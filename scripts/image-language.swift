import Foundation
import Vision
import NaturalLanguage

let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.recognitionLanguages = ["en-US", "tr-TR"]
try VNImageRequestHandler(url: URL(fileURLWithPath: CommandLine.arguments[1])).perform([request])
let lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
let recognizer = NLLanguageRecognizer()
recognizer.processString(lines.joined(separator: " "))
if recognizer.dominantLanguage == .english,
   (recognizer.languageHypotheses(withMaximum: 2)[.english] ?? 0) >= 0.75 {
    print("en")
}
