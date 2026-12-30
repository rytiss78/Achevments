param([string]$Tools="$env:USERPROFILE\Android daily games\work\tools")
$ErrorActionPreference="Stop"
Set-Location "$PSScriptRoot\.."
$env:JAVA_HOME="$Tools\jdk17.0.21_1"
$java="$env:JAVA_HOME\bin"
$build="$Tools\build\android-15"
$platform="$Tools\platform\android-35\android.jar"
$out="$PWD\android\out-07"
$assets="$out\assets"
function Invoke-BuildStep($exe) {
 & $exe @args
 if ($LASTEXITCODE -ne 0) {throw "$exe failed ($LASTEXITCODE)"}
}
New-Item -ItemType Directory -Force -Path "$assets\ink-studies","$out\classes","$out\dex" | Out-Null
New-Item -ItemType Directory -Force "$assets\sounds" | Out-Null
Copy-Item sounds/*.wav "$assets\sounds"
Copy-Item -Path Adventure.html,dashboard.css,forms.js,catalogue.js,landscapes.js,discovery.js,features.js,backup.js,dragon.js,Woodcut-final.png -Destination $assets
# Keep original atlases in the workspace. Each packaged scene uses a full resolution original.
$guides=Get-Content depth-guides.json -Raw | ConvertFrom-Json
for($i=0;$i -lt $guides.Count;$i++){
 if(!(Test-Path "ink-studies/print-$i.png")){throw "Missing HD print $i"}
}
Copy-Item -Path ink-studies/young-copper.png,ink-studies/elder-copper.png,ink-studies/*.woff2,ink-studies/*license.txt -Destination "$assets\ink-studies"
Get-ChildItem ink-studies -Filter "print-*.png" | Copy-Item -Destination "$assets\ink-studies"
$js=(Get-Content dashboard.js -Raw -Encoding utf8).Replace(' target="_blank"','')
[IO.File]::WriteAllText("$assets\dashboard.js",$js)
Invoke-BuildStep "$build\aapt2.exe" compile --dir android/res --no-crunch -o "$out\res.zip"
Invoke-BuildStep "$build\aapt2.exe" link -I $platform --manifest android/AndroidManifest.xml -o "$out\base.apk" "$out\res.zip"
Invoke-BuildStep "$java\javac.exe" -encoding UTF-8 -source 8 -target 8 -classpath $platform -d "$out\classes" android/MainActivity.java android/InkView.java android/CalendarSync.java android/ShareCard.java android/Reminders.java android/ReminderTime.java android/PublicListings.java android/ProgressFile.java
Invoke-BuildStep "$java\jar.exe" cf "$out\app.jar" -C "$out\classes" .
Invoke-BuildStep "$java\java.exe" -cp "$build\lib\d8.jar" com.android.tools.r8.D8 --min-api 26 --lib $platform --output "$out\dex" "$out\app.jar"
Invoke-BuildStep "$java\jar.exe" uf "$out\base.apk" -C "$out\dex" classes.dex -C "$out" assets
Invoke-BuildStep "$build\zipalign.exe" -f 4 "$out\base.apk" "$out\aligned.apk"
$key="$PSScriptRoot\prototype.jks"
if (!(Test-Path $key)){
 Invoke-BuildStep "$java\keytool.exe" -genkeypair -alias prototype -keystore $key -storepass android -keypass android -dname "CN=Achevments Local Prototype" -keyalg RSA -keysize 2048 -validity 10000
}
Invoke-BuildStep "$java\java.exe" -jar "$build\lib\apksigner.jar" sign --ks $key --ks-pass pass:android --out Achevments-0.7.apk "$out\aligned.apk"
Invoke-BuildStep "$java\java.exe" -jar "$build\lib\apksigner.jar" verify --verbose Achevments-0.7.apk
Invoke-BuildStep "$build\aapt.exe" dump permissions Achevments-0.7.apk
Get-Item Achevments-0.7.apk | Select-Object Name,Length
