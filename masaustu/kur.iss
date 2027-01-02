; Kurulum dosyası: yönetici izni istemez, masaüstüne ve Başlat menüsüne simge koyar
[Setup]
AppId={{7C0E7C4B-2D5B-4B0E-9A55-B05E4E5A1F10}
AppName=Boşver
AppVersion=1.0.0
AppPublisher=Boşver
DefaultDirName={localappdata}\Programs\Bosver
DisableProgramGroupPage=yes
DisableDirPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
OutputDir=cikti
OutputBaseFilename=Bosver-Kurulum
SetupIconFile=simge.ico
UninstallDisplayIcon={app}\Bosver.exe
WizardStyle=modern
Compression=lzma2/max
SolidCompression=yes
CloseApplications=yes

[Languages]
Name: "tr"; MessagesFile: "compiler:Languages\Turkish.isl"

[Files]
Source: "yayin\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs
Source: "MicrosoftEdgeWebview2Setup.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall; Check: GerekliMi

[Icons]
Name: "{autoprograms}\Boşver"; Filename: "{app}\Bosver.exe"
Name: "{autodesktop}\Boşver"; Filename: "{app}\Bosver.exe"

[Run]
Filename: "{tmp}\MicrosoftEdgeWebview2Setup.exe"; Parameters: "/silent /install"; StatusMsg: "Gerekli parça kuruluyor..."; Check: GerekliMi
Filename: "{app}\Bosver.exe"; Description: "Boşver'i aç"; Flags: nowait postinstall skipifsilent

[Code]
function GerekliMi: Boolean;
var v: String;
begin
  Result := not ((RegQueryStringValue(HKLM32, 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', v) and (v <> '') and (v <> '0.0.0.0'))
    or (RegQueryStringValue(HKCU, 'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', v) and (v <> '') and (v <> '0.0.0.0')));
end;
