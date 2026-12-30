# Run from PowerShell to re-export the side-facing B walk test in isolation.
$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath (Join-Path $PSScriptRoot '..\..')
try {
node experiments/tea-walk/draw.cjs
if ($LASTEXITCODE -ne 0){throw "Could not draw walk cels"}
node experiments/tea-walk/veranda.cjs
if ($LASTEXITCODE -ne 0){throw "Could not draw veranda"}
$godot = "$env:LOCALAPPDATA\Programs\Godot\Godot_v4.8-stable_mono_win64\Godot_v4.8-stable_mono_win64_console.exe"
$ErrorActionPreference = 'Stop'
$dest = 'preview\CastStudy\WalkFlow'
$opt = @('--path','experiments/tea-walk','--position','-32000,-32000','--audio-driver','Dummy','--disable-vsync','--fixed-fps','20','--display-driver','windows','--rendering-method','gl_compatibility','--script','res://capture.gd','--quit-after','490')
$p=Start-Process -FilePath $godot -ArgumentList $opt -WindowStyle Hidden -RedirectStandardOutput "$dest\render.log" -RedirectStandardError "$dest\render-err.log" -Wait -PassThru
Get-Content "$dest\render.log" -Tail 12
Get-Content "$dest\render-err.log" -Head 20
if ($p.ExitCode -ne 0 -or !(Select-String -Quiet -SimpleMatch -Path "$dest\render.log" -Pattern 'Godot viewport captured 460')) { throw "Godot capture failed" }
node experiments/tea-walk/check.cjs
if ($LASTEXITCODE -ne 0){throw "Failed to verify footage"}
$ErrorActionPreference = 'Stop'
$ff = (Get-ChildItem -LiteralPath 'tools/.video/imageio_ffmpeg/binaries' -Filter '*.exe')[0].FullName
Push-Location -LiteralPath 'preview/CastStudy/WalkFlow'
try {
    # Two fixed-camera walks followed by two closer moving-camera shots.
    & $ff -y -loglevel error -framerate 20 -i frames/f%04d.png -filter_complex "[0:v]split=3[a][b][c];[a]trim=end_frame=140,setpts=PTS-STARTPTS,scale=1152:720:flags=neighbor,setsar=1[room];[b]trim=start_frame=140:end_frame=220,setpts=PTS-STARTPTS,crop=128:80:32:19,scale=1152:720:flags=neighbor,setsar=1[walk];[c]trim=start_frame=300:end_frame=380,setpts=PTS-STARTPTS,crop=128:80:32:19,scale=1152:720:flags=neighbor,setsar=1[carry];[room][walk][carry]concat=n=3:v=1:a=0,format=yuv420p[out]" -map "[out]" -c:v libx264 -crf 12 -r 20 -preset fast -movflags +faststart B-Walk-Godot.mp4
    if($LASTEXITCODE -ne 0){ throw "Video encoding failed" }
    # Compare the two synchronized tracking passes, including the entire steam cycle.
    & $ff -y -loglevel error -framerate 20 -start_number 140 -i frames/f%04d.png -framerate 20 -start_number 300 -i frames/f%04d.png -filter_complex "[0:v]trim=end_frame=160,crop=64:66:64:28,pad=65:66:0:0:color=0x563744[a];[1:v]trim=end_frame=160,crop=64:66:69:28[b];[a][b]hstack,split=2[c][d];[c]palettegen=reserve_transparent=1[p];[d]scale=645:330:flags=neighbor[u];[u][p]paletteuse=dither=none" -frames:v 160 -loop 0 Sleeves-Steam.gif
    if($LASTEXITCODE -ne 0){ throw "Sleeve preview failed" }
    & $ff -y -loglevel error -framerate 20 -start_number 300 -i frames/f%04d.png -filter_complex "[0:v]trim=end_frame=160,crop=56:44:72:28,split=2[a][b];[a]palettegen=reserve_transparent=1[p];[b]scale=448:352:flags=neighbor[u];[u][p]paletteuse=dither=none" -frames:v 160 -loop 0 Waitress-Blink.gif
    if($LASTEXITCODE -ne 0){ throw "Blink preview failed" }
    foreach($kind in @('Walk','Carry')){
       $start=if($kind -eq 'Walk'){140}else{300}
       & $ff -y -loglevel error -framerate 20 -start_number $start -i frames/f%04d.png -filter_complex "[0:v]trim=end_frame=160,crop=128:88:32:16,split=2[a][b];[a]palettegen=reserve_transparent=1[p];[b]scale=512:352:flags=neighbor[u];[u][p]paletteuse=dither=none" -frames:v 160 -loop 0 "B-$kind.gif"
       if($LASTEXITCODE -ne 0){ throw "GIF encoding failed" }
    }
    & $ff -y -loglevel error -framerate 20 -i frames/f%04d.png -filter_complex "[0:v]trim=end_frame=140,split=2[a][b];[a]palettegen=reserve_transparent=1[p];[b]scale=768:480:flags=neighbor[u];[u][p]paletteuse=dither=none" -frames:v 140 -loop 0 B-Room.gif
    if($LASTEXITCODE -ne 0){ throw "Room GIF encoding failed" }
    Get-ChildItem -Path 'B-*.gif','B-*.mp4' | Select-Object Name,Length
} finally {Pop-Location}
} finally {Pop-Location}
