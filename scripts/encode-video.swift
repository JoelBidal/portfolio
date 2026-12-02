// Web version of a design video, with no extra tools (macOS only, uses AVFoundation).
//
//   swift scripts/encode-video.swift <source> <out.mp4> <poster.jpg> <maxSide> <bitrate> [--audio] [--poster-at <s>]
//   swift scripts/encode-video.swift originals/thermal.mp4 \
//     src/assets/designs/thermal/thermal-01.mp4 src/assets/designs/thermal/thermal-01.jpg 1600 4500000
//
// maxSide caps the longest side in pixels (never upscales).
//
// Re-encodes to H.264 (fast start) at a set bitrate and writes the first frame as a
// JPEG, used as the poster. Drops the audio unless --audio is given (then AAC, 128
// kbps: bookmarks videos play with sound). --poster-at takes the poster from that
// second instead of the first frame (for videos that open on black). Keep the
// full-quality source in originals/.
import AVFoundation
import AppKit

let args = CommandLine.arguments
let input = URL(fileURLWithPath: args[1])
let output = URL(fileURLWithPath: args[2])
let posterURL = URL(fileURLWithPath: args[3])
let maxSide = Double(args[4])!
let bitrate = Int(args[5])!
let keepAudio = args.contains("--audio")
let posterAt = args.firstIndex(of: "--poster-at").flatMap { Double(args[$0 + 1]) } ?? 0

/// A reader output and the writer input it feeds (used from one queue at a time).
struct Feed: @unchecked Sendable {
  let out: AVAssetReaderOutput
  let input: AVAssetWriterInput
}

let asset = AVURLAsset(url: input)
let sem = DispatchSemaphore(value: 0)

Task {
  let track = try await asset.loadTracks(withMediaType: .video).first!
  let natural = try await track.load(.naturalSize)
  let transform = try await track.load(.preferredTransform)
  let fps = try await track.load(.nominalFrameRate)
  let size = natural.applying(transform)
  let srcW = abs(size.width), srcH = abs(size.height)
  let scale = min(1, maxSide / max(srcW, srcH))
  // Even dimensions for H.264.
  let w = Int((srcW * scale / 2).rounded()) * 2
  let h = Int((srcH * scale / 2).rounded()) * 2
  print("source \(Int(srcW))x\(Int(srcH)) @ \(fps)fps -> \(w)x\(h)")

  // Poster: the first frame (or the one at --poster-at), at the size of the encoded video.
  let gen = AVAssetImageGenerator(asset: asset)
  gen.appliesPreferredTrackTransform = true
  gen.maximumSize = CGSize(width: w, height: h)
  gen.requestedTimeToleranceBefore = .zero
  gen.requestedTimeToleranceAfter = .zero
  let (cg, _) = try await gen.image(at: CMTime(seconds: posterAt, preferredTimescale: 600))
  let rep = NSBitmapImageRep(cgImage: cg)
  try rep.representation(using: .jpeg, properties: [.compressionFactor: 0.9])!.write(to: posterURL)

  try? FileManager.default.removeItem(at: output)
  let reader = try AVAssetReader(asset: asset)
  let readerOut = AVAssetReaderTrackOutput(track: track, outputSettings: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange,
  ])
  reader.add(readerOut)

  let writer = try AVAssetWriter(outputURL: output, fileType: .mp4)
  writer.shouldOptimizeForNetworkUse = true
  let writerIn = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: w,
    AVVideoHeightKey: h,
    AVVideoScalingModeKey: AVVideoScalingModeResizeAspectFill,
    AVVideoCompressionPropertiesKey: [
      AVVideoAverageBitRateKey: bitrate,
      AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
      AVVideoMaxKeyFrameIntervalKey: Int(fps.rounded()) * 2,
    ],
  ])
  writerIn.transform = transform
  writerIn.expectsMediaDataInRealTime = false
  writer.add(writerIn)

  // Audio (optional): decoded to PCM, re-encoded to AAC.
  var feeds = [Feed(out: readerOut, input: writerIn)]
  if keepAudio, let audio = try await asset.loadTracks(withMediaType: .audio).first {
    let audioOut = AVAssetReaderTrackOutput(track: audio, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM])
    reader.add(audioOut)
    let audioIn = AVAssetWriterInput(mediaType: .audio, outputSettings: [
      AVFormatIDKey: kAudioFormatMPEG4AAC,
      AVNumberOfChannelsKey: 2,
      AVSampleRateKey: 44100,
      AVEncoderBitRateKey: 128_000,
    ])
    audioIn.expectsMediaDataInRealTime = false
    writer.add(audioIn)
    feeds.append(Feed(out: audioOut, input: audioIn))
  } else if keepAudio {
    print("no audio track in the source")
  }

  reader.startReading()
  writer.startWriting()
  writer.startSession(atSourceTime: .zero)
  // Each track is fed on its own queue, so the writer can interleave them.
  let group = DispatchGroup()
  for (i, feed) in feeds.enumerated() {
    group.enter()
    feed.input.requestMediaDataWhenReady(on: DispatchQueue(label: "encode.\(i)")) {
      while feed.input.isReadyForMoreMediaData {
        guard let sample = feed.out.copyNextSampleBuffer() else {
          feed.input.markAsFinished()
          group.leave()
          return
        }
        feed.input.append(sample)
      }
    }
  }
  await withCheckedContinuation { (done: CheckedContinuation<Void, Never>) in
    group.notify(queue: .global()) { done.resume() }
  }
  await writer.finishWriting()
  print("status \(writer.status.rawValue) \(writer.error?.localizedDescription ?? "")")
  sem.signal()
}
sem.wait()
