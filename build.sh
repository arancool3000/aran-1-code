#!/bin/zsh
# Builds "Aran-1 Code.app" next to this file. build.sh install also puts it into /Applications.
set -e
cd "${0:A:h}"
APP="build/Aran-1 Code.app"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
if [[ ! -f build/icon.icns || icon.swift -nt build/icon.icns ]]; then
  swiftc -O icon.swift -o build/icon-maker
  build/icon-maker build/icon.iconset
  iconutil -c icns build/icon.iconset -o build/icon.icns
fi
cp build/icon.icns "$APP/Contents/Resources/"
if [[ ! -x "$APP/Contents/MacOS/Aran-1 Code" || App.swift -nt "$APP/Contents/MacOS/Aran-1 Code" ]]; then
  swiftc -O -swift-version 5 -target arm64-apple-macos13.3 App.swift -o "$APP/Contents/MacOS/Aran-1 Code"
fi
for f in "$APP/Contents/Resources/"*.js(N); do rm "$f"; done
cp server.py film.py app.html app.css "$APP/Contents/Resources/"
for f in *.js; do [[ $f == test_* && $f != test_ui.js ]] || cp $f "$APP/Contents/Resources/"; done
V=$(cat version.txt)
cat > "$APP/Contents/Info.plist" <<END
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Aran-1 Code</string>
<key>CFBundleDisplayName</key><string>Aran-1 Code</string>
<key>CFBundleIdentifier</key><string>com.aran.aran1code</string>
<key>CFBundleExecutable</key><string>Aran-1 Code</string>
<key>CFBundleIconFile</key><string>icon</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>$V</string>
<key>CFBundleVersion</key><string>$V</string>
<key>LSMinimumSystemVersion</key><string>13.3</string>
<key>NSHighResolutionCapable</key><true/>
<key>LSApplicationCategoryType</key><string>public.app-category.education</string>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>
END
codesign --force --sign - "$APP" 2>/dev/null
echo "built $V"
if [[ $1 == install ]]; then
  ditto "$APP" "/Applications/Aran-1 Code.app"
  echo "installed in /Applications"
fi
