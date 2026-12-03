// frames2mp4 <dir with frames/ and times.json> <out.mp4> <poster.jpg> <width> <bitrate> [trimStart] [duration] [posterAt]
// Builds a 30 fps H.264 mp4 from screencast frames (at each tick, the latest frame
// captured by then), scaled to <width>, from trimStart for duration seconds, and saves
// a poster (the frame at posterAt seconds into the clip, or 40% in). Used by run.mjs.
import AVFoundation
import AppKit

let a = CommandLine.arguments
let dir = URL(fileURLWithPath: a[1])
let out = URL(fileURLWithPath: a[2])
let posterURL = URL(fileURLWithPath: a[3])
let outW = Int(a[4])!
let bitrate = Int(a[5])!
let trim = a.count > 6 ? Double(a[6])! : 0
let maxDur = a.count > 7 ? Double(a[7])! : 1e9
let posterAt = a.count > 8 ? Double(a[8])! : -1

let times = try! JSONDecoder().decode([Double].self, from: Data(contentsOf: dir.appendingPathComponent("times.json")))
func image(_ i: Int) -> CGImage? {
  let url = dir.appendingPathComponent("frames").appendingPathComponent(String(format: "%04d.jpg", i))
  guard let src = CGImageSourceCreateWithURL(url as CFURL, nil) else { return nil }
  return CGImageSourceCreateImageAtIndex(src, 0, nil)
}
// Frames inside [trim, trim + maxDur]; the one just before trim starts the clip.
var keep = times.indices.filter { times[$0] >= trim && times[$0] <= trim + maxDur }
if let before = times.indices.last(where: { times[$0] < trim }) { keep.insert(before, at: 0) }
keep = keep.filter { image($0) != nil }
let first = image(keep[0])!
let outH = Int((Double(outW) * Double(first.height) / Double(first.width) / 2).rounded()) * 2

try? FileManager.default.removeItem(at: out)
let writer = try! AVAssetWriter(outputURL: out, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: outW, AVVideoHeightKey: outH,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: bitrate, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalKey: 60],
])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB, kCVPixelBufferWidthKey as String: outW, kCVPixelBufferHeightKey as String: outH,
])
writer.add(input)
if !writer.startWriting() {
  print("cannot start: \(writer.error?.localizedDescription ?? "?") \((writer.error as NSError?)?.userInfo ?? [:])")
  exit(1)
}
writer.startSession(atSourceTime: .zero)

func buffer(_ img: CGImage) -> CVPixelBuffer {
  var pb: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
  CVPixelBufferLockBaseAddress(pb!, [])
  let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pb!), width: outW, height: outH, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pb!), space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue)!
  ctx.interpolationQuality = .high
  ctx.draw(img, in: CGRect(x: 0, y: 0, width: outW, height: outH))
  CVPixelBufferUnlockBaseAddress(pb!, [])
  return pb!
}

// Constant 30 fps: at each tick, the latest frame captured by then (the screencast
// only sends a frame when something changes).
let fps = 30.0
let end = min(maxDur, (times.last ?? 0) - trim)
var cursor = 0
var cache: (Int, CGImage)? = nil
for k in 0..<Int(end * fps) {
  let t = Double(k) / fps
  while cursor + 1 < keep.count && times[keep[cursor + 1]] - trim <= t { cursor += 1 }
  let idx = keep[cursor]
  let img: CGImage
  if let c = cache, c.0 == idx { img = c.1 } else { img = image(idx)!; cache = (idx, img) }
  while !input.isReadyForMoreMediaData { usleep(2000) }
  if writer.status == .failed {
    print("failed at \(t): \(writer.error?.localizedDescription ?? "?")")
    exit(1)
  }
  adaptor.append(buffer(img), withPresentationTime: CMTime(value: CMTimeValue(k), timescale: CMTimeScale(fps)))
}
input.markAsFinished()
let sem = DispatchSemaphore(value: 0)
writer.finishWriting { sem.signal() }
sem.wait()
let posterIdx = posterAt >= 0 ? (keep.last(where: { times[$0] - trim <= posterAt }) ?? keep[0]) : keep[keep.count * 2 / 5]
let rep = NSBitmapImageRep(cgImage: image(posterIdx)!)
try! rep.representation(using: .jpeg, properties: [.compressionFactor: 0.85])!.write(to: posterURL)
print("status \(writer.status.rawValue) \(outW)x\(outH) frames \(Int(end * fps)) dur \(String(format: "%.2f", end)) \(writer.error?.localizedDescription ?? "")")
