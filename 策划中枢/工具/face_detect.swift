import Foundation
import Vision
import AppKit

guard CommandLine.arguments.count >= 2 else {
    fputs("usage: face_detect <image_path>\n", stderr)
    exit(2)
}

let path = CommandLine.arguments[1]
let url = URL(fileURLWithPath: path)
let handler = VNImageRequestHandler(url: url, options: [:])
let req = VNDetectFaceRectanglesRequest()
try handler.perform([req])

guard let results = req.results, !results.isEmpty else {
    print("[]")
    exit(0)
}

let sorted = results.sorted {
    ($0.boundingBox.width * $0.boundingBox.height) > ($1.boundingBox.width * $1.boundingBox.height)
}
let out: [[String: Double]] = sorted.map { obs in
    let b = obs.boundingBox
    // Vision uses bottom-left origin; convert to top-left normalized coordinates
    return [
        "x": Double(b.origin.x),
        "y": Double(1.0 - b.origin.y - b.size.height),
        "w": Double(b.size.width),
        "h": Double(b.size.height)
    ]
}
let data = try JSONSerialization.data(withJSONObject: out, options: [])
print(String(data: data, encoding: .utf8)!)
