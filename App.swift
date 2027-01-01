// Aran-1 Code: the window. It starts the engine (server.py), shows the page, and lends it what only a Mac app has:
// menus, the folder picker, moving the window. Nothing else can talk to the engine: the key is new every time.
import AppKit
import WebKit

let args = CommandLine.arguments
/// --test FOLDER: an invisible window, the robot of test_ui.js, pictures in FOLDER. Never comes to the front.
let testing: String? = args.firstIndex(of: "--test").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil }

final class Engine {
    let process = Process()
    private let out = Pipe()
    func start(_ ready: @escaping (URL?) -> Void) {
        let res = Bundle.main.resourcePath!
        let python = ["/opt/homebrew/bin/python3.12", "/usr/bin/python3", "/opt/homebrew/bin/python3", "/usr/local/bin/python3"].first { FileManager.default.isExecutableFile(atPath: $0) }
        guard let python else { ready(nil); return }
        process.executableURL = URL(fileURLWithPath: python)
        process.arguments = [res + "/server.py"]
        var env = ProcessInfo.processInfo.environment
        env["ARAN_CODE_CHILD"] = "1"
        env["PYTHONDONTWRITEBYTECODE"] = "1"
        env["PATH"] = (env["PATH"] ?? "/usr/bin:/bin") + ":/opt/homebrew/bin:/usr/local/bin:/usr/sbin:/sbin"
        if let t = testing {
            env["ARAN_CODE_TEST"] = "1"; env["ARAN_CODE_CONF"] = t + "/conf"; env["ARAN_CODE_ROOT"] = t + "/root"; env["ARAN_CODE_TRASH"] = t + "/bin"
        }
        process.environment = env
        process.standardOutput = out
        process.standardInput = FileHandle.nullDevice
        var said = Data(), told = false
        out.fileHandleForReading.readabilityHandler = { h in
            let d = h.availableData
            if d.isEmpty { h.readabilityHandler = nil; if !told { told = true; DispatchQueue.main.async { ready(nil) } }; return }
            said.append(d)
            if !told, let s = String(data: said, encoding: .utf8), let line = s.split(separator: "\n").first, s.contains("\n") {
                told = true
                DispatchQueue.main.async { ready(URL(string: String(line))) }
            }
        }
        do { try process.run() } catch { told = true; ready(nil) }
    }
    func stop() { if process.isRunning { process.terminate() } }
}

/// Keeps no grip on the app, so that closing really closes
final class Mail: NSObject, WKScriptMessageHandler {
    weak var to: App?
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.host == "127.0.0.1", let d = m.body as? [String: Any] else { return }
        to?.got(d)
    }
}

final class App: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate, NSMenuItemValidation {
    var window: NSWindow!
    var web: WKWebView!
    let engine = Engine(), mail = Mail()
    var home: URL?
    let night = NSColor(srgbRed: 14/255, green: 12/255, blue: 36/255, alpha: 1)

    func applicationDidFinishLaunching(_ n: Notification) {
        menus()
        let c = WKWebViewConfiguration()
        mail.to = self
        c.userContentController.add(mail, name: "app")
        c.preferences.isElementFullscreenEnabled = true
        c.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: NSRect(x: 0, y: 0, width: 1360, height: 860), configuration: c)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.underPageBackgroundColor = night
        web.setValue(false, forKey: "drawsBackground")
        web.allowsBackForwardNavigationGestures = false
        if #available(macOS 13.3, *) { web.isInspectable = true }
        window = NSWindow(contentRect: web.frame, styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
        window.title = "Aran-1 Code"
        window.titleVisibility = .hidden
        window.titlebarAppearsTransparent = true
        window.backgroundColor = night
        window.minSize = NSSize(width: 940, height: 600)
        window.isReleasedWhenClosed = false
        window.contentView = web
        window.delegate = self
        window.tabbingMode = .disallowed
        if testing == nil {
            window.center()
            window.setFrameAutosaveName("main")
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
        } else {
            window.setFrameOrigin(NSPoint(x: -4000, y: -4000)); window.orderBack(nil)
        }
        begin()
    }
    func begin() {
        engine.start { [weak self] url in
            guard let self else { return }
            guard let url else { self.trouble(); return }
            self.home = url
            let extra = testing != nil ? "&quiet" : ""
            self.web.load(URLRequest(url: URL(string: url.absoluteString + extra)!))
        }
    }
    func trouble() {
        if testing != nil { print("the engine did not start"); exit(1) }
        let a = NSAlert()
        a.messageText = "The engine did not start."
        a.informativeText = "Aran-1 Code needs Python. Open Terminal, type python3 and press Return: macOS then offers to install it."
        a.runModal()
        NSApp.terminate(nil)
    }

    // ---- what the page asks for
    func got(_ d: [String: Any]) {
        switch d["do"] as? String {
        case "folder": pickFolder()
        case "open": if let s = d["url"] as? String, let u = URL(string: s), ["http", "https"].contains(u.scheme ?? "") { NSWorkspace.shared.open(u) }
        case "drag": if let e = NSApp.currentEvent, [.leftMouseDown, .leftMouseDragged].contains(e.type) { window.performDrag(with: e) }
        case "show": if let p = d["path"] as? String, p.hasSuffix(".html") || p.hasSuffix(".htm"), FileManager.default.fileExists(atPath: p) { NSWorkspace.shared.open(URL(fileURLWithPath: p)) }
        case "zoom": window.performZoom(nil)
        case "look": window.appearance = NSAppearance(named: (d["day"] as? Bool ?? false) ? .aqua : .darkAqua)
        default: break
        }
    }
    func tell(_ d: [String: String]) {
        guard let j = try? JSONSerialization.data(withJSONObject: d), let s = String(data: j, encoding: .utf8) else { return }
        web.evaluateJavaScript("window.fromApp&&fromApp(\(s))")
    }
    @objc func pickFolder() {
        let p = NSOpenPanel()
        p.canChooseDirectories = true; p.canChooseFiles = false; p.canCreateDirectories = true
        p.prompt = "Use this folder"; p.message = "Where is the code you want to work on?"
        p.beginSheetModal(for: window) { r in if r == .OK, let u = p.url { self.tell(["do": "folder", "path": u.path]) } }
    }
    @objc func key(_ i: NSMenuItem) { tell(["do": "key", "key": i.representedObject as? String ?? ""]) }
    func validateMenuItem(_ i: NSMenuItem) -> Bool { true }

    // ---- the page stays the page
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        let u = a.request.url, main = a.targetFrame?.isMainFrame ?? false
        if main { decisionHandler(u?.host == "127.0.0.1" && u?.port == home?.port ? .allow : .cancel); return }
        if a.targetFrame == nil { if let u, ["http", "https"].contains(u.scheme ?? "") { NSWorkspace.shared.open(u) }; decisionHandler(.cancel); return }
        decisionHandler(.allow)
    }
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url, ["http", "https"].contains(u.scheme ?? ""), u.host != "127.0.0.1" { NSWorkspace.shared.open(u) }
        return nil
    }
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { w.reload() }
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) { if testing != nil { robot() } }

    // ---- alert, confirm and prompt of the pages people write
    func box(_ m: String, _ buttons: [String]) -> NSAlert { let a = NSAlert(); a.messageText = String(m.prefix(600)); a.informativeText = "Your page says this."; buttons.forEach { a.addButton(withTitle: $0) }; return a }
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping @MainActor @Sendable () -> Void) {
        if testing != nil { completionHandler(); return }
        box(m, ["OK"]).beginSheetModal(for: window) { _ in completionHandler() }
    }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping @MainActor @Sendable (Bool) -> Void) {
        if testing != nil { completionHandler(true); return }
        box(m, ["OK", "Cancel"]).beginSheetModal(for: window) { r in completionHandler(r == .alertFirstButtonReturn) }
    }
    func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt p: String, defaultText t: String?, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping @MainActor @Sendable (String?) -> Void) {
        if testing != nil { completionHandler("x"); return }
        let a = box(p, ["OK", "Cancel"]), i = NSTextField(frame: NSRect(x: 0, y: 0, width: 260, height: 24))
        i.stringValue = t ?? ""; a.accessoryView = i; a.window.initialFirstResponder = i
        a.beginSheetModal(for: window) { r in completionHandler(r == .alertFirstButtonReturn ? i.stringValue : nil) }
    }

    // ---- coming and going
    func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { true }
    func applicationShouldTerminate(_ s: NSApplication) -> NSApplication.TerminateReply {
        guard testing == nil, web != nil, engine.process.isRunning else { return .terminateNow }
        var done = false
        let end = { if !done { done = true; NSApp.reply(toApplicationShouldTerminate: true) } }
        web.callAsyncJavaScript("if(window.lastWords)await lastWords();", arguments: [:], in: nil, in: .page) { _ in end() }   // what was typed a moment ago is saved first
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { end() }
        return .terminateLater
    }
    func applicationWillTerminate(_ n: Notification) { engine.stop() }

    func menus() {
        let bar = NSMenu()
        func menu(_ t: String, _ items: [NSMenuItem]) { let i = NSMenuItem(), m = NSMenu(title: t); items.forEach(m.addItem); i.submenu = m; bar.addItem(i) }
        func say(_ t: String, _ k: String, _ what: String, _ mod: NSEvent.ModifierFlags = .command) -> NSMenuItem { let i = NSMenuItem(title: t, action: #selector(key(_:)), keyEquivalent: k); i.target = self; i.representedObject = what; i.keyEquivalentModifierMask = mod; return i }
        func std(_ t: String, _ s: Selector, _ k: String, _ mod: NSEvent.ModifierFlags = .command) -> NSMenuItem { let i = NSMenuItem(title: t, action: s, keyEquivalent: k); i.keyEquivalentModifierMask = mod; return i }
        let folder = NSMenuItem(title: "Use Another Folder…", action: #selector(pickFolder), keyEquivalent: "o"); folder.target = self
        menu("Aran-1 Code", [std("About Aran-1 Code", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), ""), .separator(), std("Hide Aran-1 Code", #selector(NSApplication.hide(_:)), "h"), std("Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option]), .separator(), std("Quit Aran-1 Code", #selector(NSApplication.terminate(_:)), "q")])
        menu("File", [say("New File…", "n", "new"), folder, .separator(), say("Save", "s", "save"), say("Close File", "w", "close")])
        menu("Edit", [say("Undo", "z", "undo"), say("Redo", "z", "redo", [.command, .shift]), .separator(), std("Cut", #selector(NSText.cut(_:)), "x"), std("Copy", #selector(NSText.copy(_:)), "c"), std("Paste", #selector(NSText.paste(_:)), "v"), std("Select All", #selector(NSText.selectAll(_:)), "a"), .separator(), say("Find…", "f", "find")])
        menu("Code", [say("Run or Stop", "r", "run"), say("Slow Motion", "r", "slow", [.command, .shift]), say("Explain What I Marked", "e", "explain")])
        menu("Learn", [say("Five Good Minutes", "l", "five"), say("My Sky", "3", "sky"), say("Weak Spots and Projects", "2", "learn")])
        menu("View", [say("Bigger Code", "+", "bigger"), say("Smaller Code", "-", "smaller"), .separator(), std("Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control])])
        menu("Window", [std("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"), std("Zoom", #selector(NSWindow.performZoom(_:)), "")])
        NSApp.mainMenu = bar
    }

    // ---- the robot, for tests
    var started = false
    func robot() {
        if started { return }; started = true
        let which = args.firstIndex(of: "--only").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil } ?? ""
        let js = """
        await new Promise(r=>{const s=document.createElement('script');s.src='/test_ui.js';s.onload=r;s.onerror=r;document.body.appendChild(s)});
        for(let i=0;i<100&&!window.READY;i++)await new Promise(r=>setTimeout(r,50));
        return await robot(...(which?which.split(','):[]));
        """
        if which == "none" { web.callAsyncJavaScript("for(let i=0;i<100&&!window.READY;i++)await new Promise(r=>setTimeout(r,50));S.set.calm=true;dress()", arguments: [:], in: nil, in: .page) { _ in self.shots(0) }; return }
        web.callAsyncJavaScript(js, arguments: ["which": which], in: nil, in: .page) { r in
            switch r { case .success(let v): print(v as? String ?? "?"); case .failure(let e): print("FAIL", e) }
            self.shots(0)
        }
    }
    /// pictures: FOLDER/shots.json is a list of [name, JavaScript]
    func shots(_ n: Int) {
        guard let t = testing, let d = FileManager.default.contents(atPath: t + "/shots.json"), let L = try? JSONSerialization.jsonObject(with: d) as? [[String]], n < L.count else { engine.stop(); exit(0) }
        web.callAsyncJavaScript(L[n][1] + ";await new Promise(r=>setTimeout(r,900));", arguments: [:], in: nil, in: .page) { r in
            if case .failure(let e) = r { print("shot", L[n][0], e) }
            self.web.takeSnapshot(with: nil) { i, _ in
                if let i, let tiff = i.tiffRepresentation, let b = NSBitmapImageRep(data: tiff), let png = b.representation(using: .png, properties: [:]) { try? png.write(to: URL(fileURLWithPath: t + "/" + L[n][0] + ".png")) }
                self.shots(n + 1)
            }
        }
    }
}

setvbuf(stdout, nil, _IOLBF, 0)
let app = NSApplication.shared
let me = App()
app.delegate = me
app.setActivationPolicy(testing == nil ? .regular : .prohibited)
app.run()
