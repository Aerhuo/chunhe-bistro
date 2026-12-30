# Run with PowerShell 7. The pinned runtime is cached outside the Godot project.
param([string]$Godot = $env:GODOT_EXE)
$ErrorActionPreference = 'Stop'
if (!$Godot) {
    $Godot = Join-Path $env:LOCALAPPDATA 'Programs\Godot\Godot_v4.8-stable_mono_win64\Godot_v4.8-stable_mono_win64_console.exe'
    if (!(Test-Path -LiteralPath $Godot)) { $Godot = (Get-Command godot).Source }
}
$project = Join-Path $PSScriptRoot 'live'
$base = Join-Path $PSScriptRoot 'exports'
$cache = Join-Path $base 'cache'
$stage = Join-Path $base 'staging'
$dest = Join-Path $base 'Windows'
$target = Join-Path $dest '春和小馆.exe'
$backup = Join-Path $base 'previous.exe'
$build = Join-Path $stage 'Chunhe.exe'
$runtime = Join-Path $cache 'windows_release_x86_64.exe'
New-Item -ItemType Directory -Force -Path $stage,$dest,$cache | Out-Null

function Invoke-GodotBuildStep([string]$Name, [string[]]$Options) {
    $log = Join-Path $stage "$Name.log"
    & $Godot --headless --path $project @Options *> $log
    if ($LASTEXITCODE -ne 0 -or (Select-String -LiteralPath $log -Pattern 'ERROR:|Assertion failed|Export failed')) {
        Get-Content -LiteralPath $log -Tail 30
        throw "Godot $Name failed. See $log"
    }
}

$version = & $Godot --version
if ($version -notmatch '^4\.8\.stable\.') { throw "Godot 4.8 stable required, found $version" }
if (!(Test-Path -LiteralPath $runtime)) {
    # Only the Windows x64 release member of the official 4.8 ZIP is needed.
    $url = 'https://github.com/godotengine/godot-builds/releases/download/4.8-stable/Godot_v4.8-stable_export_templates.tpz'
    $compressed = Join-Path $cache 'windows-4.8.bin'
    & curl.exe -fsSL --retry 2 --max-filesize 38000000 --range 1313683665-1351038272 -o $compressed $url
    if ($LASTEXITCODE -ne 0) { throw 'Could not fetch the Godot Windows runtime' }
    $source = [IO.File]::OpenRead($compressed)
    try {
        $header = [byte[]]::new(30)
        $source.ReadExactly($header,0,30)
        if ([BitConverter]::ToUInt32($header,0) -ne 0x04034b50) { throw 'Unexpected template archive' }
        $source.Position = 30 + [BitConverter]::ToUInt16($header,26) + [BitConverter]::ToUInt16($header,28)
        $inflate = [IO.Compression.DeflateStream]::new($source,[IO.Compression.CompressionMode]::Decompress)
        $bytes = [byte[]]::new(104544768)
        $inflate.ReadExactly($bytes,0,$bytes.Length)
        [IO.File]::WriteAllBytes($runtime,$bytes)
    } finally {
        if ($inflate) { $inflate.Dispose() }
        $source.Dispose()
    }
}
if ((Get-FileHash -LiteralPath $runtime -Algorithm SHA256).Hash -ne '582330ed96d4981bc408e6db5cf2c46033c5e46c43254f229a6ab1ee1711f9eb') {
    throw "Runtime verification failed. Check $runtime"
}
Invoke-GodotBuildStep 'import' @('--import')
Invoke-GodotBuildStep 'management' @('--quit-after','30','--script','res://test_management.gd')
if (!(Select-String -LiteralPath (Join-Path $stage 'management.log') -SimpleMatch 'Management input checks passed')) {
    throw 'Menu validation did not finish'
}
Invoke-GodotBuildStep 'dispatch' @('--quit-after','40','--script','res://test_dispatch.gd')
if (!(Select-String -LiteralPath (Join-Path $stage 'dispatch.log') -SimpleMatch 'Dispatch tests passed')) {
    throw 'Dispatch checks did not complete.'
}
Invoke-GodotBuildStep 'passing' @('--quit-after','40','--script','res://test_passing.gd')
if (!(Select-String -LiteralPath (Join-Path $stage 'passing.log') -SimpleMatch 'Passing checks passed')) {
    throw 'Passing checks did not complete.'
}
Invoke-GodotBuildStep 'exit' @('--quit-after','40','--script','res://test_exit.gd')
if (!(Select-String -LiteralPath (Join-Path $stage 'exit.log') -SimpleMatch 'opposing bridge traffic true')) {
    throw 'Concurrent guest traffic checks did not complete.'
}
Invoke-GodotBuildStep 'export' @('--export-release','Windows Desktop',$build)
if ((Get-Item -LiteralPath $build).Length -le (Get-Item -LiteralPath $runtime).Length) {
    throw 'Game resources missing from Windows executable'
}
$smoke = Join-Path $stage 'smoke.log'
$process = Start-Process -FilePath $build -WindowStyle Hidden -WorkingDirectory $stage -ArgumentList '--headless --fixed-fps 25 --quit-after 1900 --log-file smoke.log' -Wait -PassThru
if ($process.ExitCode -ne 0 -or !(Test-Path -LiteralPath $smoke) -or (Select-String -LiteralPath $smoke -Pattern 'ERROR:|SCRIPT ERROR|Failed to load')) {
    throw "Release smoke test failed. See $smoke"
}
if (Test-Path -LiteralPath $target) {
    [IO.File]::Replace($build,$target,$backup)
} else {
    [IO.File]::Move($build,$target)
}
Write-Output $target
