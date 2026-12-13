import Foundation
import AppKit
import Vision

let args = CommandLine.arguments
guard args.count >= 2 else {
  FileHandle.standardError.write("usage: ocr.swift <image>\n".data(using: .utf8)!)
  exit(2)
}
guard let image = NSImage(contentsOfFile: args[1]) else {
  FileHandle.standardError.write("cannot read image\n".data(using: .utf8)!)
  exit(2)
}
var rect = NSRect(origin: .zero, size: image.size)
guard let cg = image.cgImage(forProposedRect: &rect, context: nil, hints: nil) else {
  FileHandle.standardError.write("cannot make CGImage\n".data(using: .utf8)!)
  exit(2)
}
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.recognitionLanguages = ["zh-Hans", "en-US"]
request.usesLanguageCorrection = false
do {
  try VNImageRequestHandler(cgImage: cg, options: [:]).perform([request])
  for observation in request.results ?? [] {
    if let line = observation.topCandidates(1).first?.string { print(line) }
  }
} catch {
  FileHandle.standardError.write("ocr failed: \(error)\n".data(using: .utf8)!)
  exit(1)
}
