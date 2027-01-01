// Draws the app icon: the little one on a night hill, under its first stars. icon.swift OUT.iconset
import AppKit
let out = CommandLine.arguments[1]
try? FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)
func c(_ r: Int, _ g: Int, _ b: Int, _ a: CGFloat = 1) -> NSColor { NSColor(srgbRed: CGFloat(r) / 255, green: CGFloat(g) / 255, blue: CGFloat(b) / 255, alpha: a) }
func star(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ f: NSColor) {
    let p = NSBezierPath()
    for i in 0..<8 { let a = CGFloat(i) * .pi / 4 + .pi / 2, q = i % 2 == 1 ? r * 0.36 : r, pt = NSPoint(x: x + cos(a) * q, y: y + sin(a) * q); i == 0 ? p.move(to: pt) : p.line(to: pt) }
    p.close(); f.setFill(); p.fill()
}
func draw(_ px: Int) -> Data {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: px, pixelsHigh: px, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState(); NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    let t = NSAffineTransform(); t.scale(by: CGFloat(px) / 1024); t.concat()
    let box = NSBezierPath(roundedRect: NSRect(x: 100, y: 100, width: 824, height: 824), xRadius: 186, yRadius: 186)
    box.addClip()
    NSGradient(colors: [c(10, 8, 30), c(33, 27, 88), c(84, 52, 140)], atLocations: [0, 0.55, 1], colorSpace: .sRGB)!.draw(in: NSRect(x: 100, y: 100, width: 824, height: 824), angle: -90)
    // the stars of the four languages, joined like a sky map
    let S: [(CGFloat, CGFloat, CGFloat, NSColor)] = [(214, 640, 42, c(255, 130, 97)), (330, 800, 34, c(86, 204, 245)), (700, 820, 36, c(255, 255, 255)), (822, 660, 54, c(255, 212, 71))]
    let l = NSBezierPath(); l.lineWidth = 9; l.move(to: NSPoint(x: S[0].0, y: S[0].1)); S.dropFirst().forEach { l.line(to: NSPoint(x: $0.0, y: $0.1)) }; c(255, 255, 255, 0.28).setStroke(); l.stroke()
    for s in S { star(s.0, s.1, s.2, s.3) }
    // the hill
    let h = NSBezierPath(); h.move(to: NSPoint(x: 100, y: 100)); h.line(to: NSPoint(x: 100, y: 250)); h.curve(to: NSPoint(x: 924, y: 250), controlPoint1: NSPoint(x: 340, y: 345), controlPoint2: NSPoint(x: 684, y: 345)); h.line(to: NSPoint(x: 924, y: 100)); h.close(); c(13, 11, 34).setFill(); h.fill()
    // the little one: 12 by 12 squares
    let u: CGFloat = 40, ox: CGFloat = 512 - 6 * u, top: CGFloat = 764
    let lime = c(196, 240, 66); lime.setFill()
    for (x, y, w) in [(5, 0, 2), (4, 2, 4), (3, 4, 6), (2, 6, 8), (1, 8, 4), (7, 8, 4), (0, 10, 4), (8, 10, 4)] as [(CGFloat, CGFloat, CGFloat)] { NSRect(x: ox + x * u, y: top - (y + 2) * u, width: w * u, height: 2 * u + 1).fill() }
    c(16, 34, 10).setFill()
    for x in [3.9, 7.15] as [CGFloat] { NSBezierPath(roundedRect: NSRect(x: ox + x * u, y: top - 6.1 * u, width: 0.98 * u, height: 1.45 * u), xRadius: 14, yRadius: 14).fill() }
    NSGraphicsContext.restoreGraphicsState()
    return rep.representation(using: .png, properties: [:])!
}
for s in [16, 32, 128, 256, 512] { for k in [1, 2] { try! draw(s * k).write(to: URL(fileURLWithPath: "\(out)/icon_\(s)x\(s)\(k == 2 ? "@2x" : "").png")) } }
