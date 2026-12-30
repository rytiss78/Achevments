$ErrorActionPreference="Stop"
Set-Location "$PSScriptRoot\.."
Add-Type -AssemblyName System.IO.Compression.FileSystem
$package=[IO.Compression.ZipFile]::OpenRead((Resolve-Path Achevments-0.7.apk))
try {
 foreach ($entry in $package.Entries) {
  if($entry.FullName.Contains('\')) {throw "Invalid path $($entry.FullName)"}
 }
 foreach ($file in Get-ChildItem "$PSScriptRoot\out-07\assets" -File -Recurse){
  $rel=$file.FullName.Substring("$PSScriptRoot\out-07\".Length).Replace('\','/')
  $entry=$package.GetEntry($rel)
  if(!$entry){throw "Missing $rel"}
  $dest=Join-Path "$PSScriptRoot\out-07\check" $rel
  New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
  [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$dest,$true)
  if((Get-FileHash $dest).Hash -ne (Get-FileHash $file.FullName).Hash) {throw "Mismatch $rel"}
 }
 Write-Output 'All packaged assets verified'
} finally {$package.Dispose()}
