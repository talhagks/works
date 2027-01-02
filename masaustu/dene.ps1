# Kurulumu gerçek Windows'ta dener: kur, aç, içeriğe bak, tam ekran, kaldır
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Windows.Forms,System.Drawing
function Foto($ad){$b=[Windows.Forms.Screen]::PrimaryScreen.Bounds;$i=New-Object Drawing.Bitmap $b.Width,$b.Height;$g=[Drawing.Graphics]::FromImage($i);$g.CopyFromScreen(0,0,0,0,$i.Size);$k=New-Object Drawing.Bitmap $i,800,([int](800*$b.Height/$b.Width));$m=New-Object IO.MemoryStream;$k.Save($m,[Drawing.Imaging.ImageFormat]::Jpeg);"FOTO $ad "+[Convert]::ToBase64String($m.ToArray())}
function Bak($ne,$iyi){if($iyi){"tamam $ne"}else{throw "HATA $ne"}}
Start-Process cikti\Bosver-Kurulum.exe '/VERYSILENT /SUPPRESSMSGBOXES' -Wait
$exe="$env:LOCALAPPDATA\Programs\Bosver\Bosver.exe"
Bak 'kuruldu' (Test-Path $exe)
Bak 'masaustu simgesi' (@(Get-ChildItem ([Environment]::GetFolderPath('Desktop')) -Filter 'Bo*ver.lnk').Count -eq 1)
Bak 'baslat simgesi' (@(Get-ChildItem ([Environment]::GetFolderPath('Programs')) -Filter 'Bo*ver.lnk').Count -eq 1)
$env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS='--remote-debugging-port=9222'
$p=Start-Process $exe -PassThru
Start-Sleep 20
$p.Refresh();Foto 'acilis'
"baslik: $($p.MainWindowTitle)"
Bak 'calisiyor' (-not $p.HasExited)
Bak 'site acildi' ($p.MainWindowTitle -match ',')
Start-Process $exe;Start-Sleep 3
Bak 'tek pencere' (@(Get-Process Bosver).Count -eq 1)
$w=New-Object -ComObject WScript.Shell;$w.AppActivate($p.Id)|Out-Null;Start-Sleep 1
[Windows.Forms.SendKeys]::SendWait('f');Start-Sleep 4;Foto 'tam'
[Windows.Forms.SendKeys]::SendWait('f');Start-Sleep 3;Foto 'geri'
$p.CloseMainWindow()|Out-Null;$p.WaitForExit(8000)|Out-Null
Bak 'kapandi' $p.HasExited
$p=Start-Process $exe -PassThru;Start-Sleep 8;$p.Refresh();Bak 'yeniden acildi' ($p.MainWindowTitle -match 'Bo');$p.CloseMainWindow()|Out-Null;$p.WaitForExit(8000)|Out-Null
Start-Process (Get-ChildItem "$env:LOCALAPPDATA\Programs\Bosver\unins*.exe")[0].FullName '/VERYSILENT' -Wait;Start-Sleep 3
Bak 'kaldirildi' (-not (Test-Path $exe))
