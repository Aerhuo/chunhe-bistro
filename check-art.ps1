$ErrorActionPreference = 'Stop'

Push-Location -LiteralPath $PSScriptRoot
try {
    Write-Host 'Building the live art atlas'
    node live/pack.cjs
    if ($LASTEXITCODE -ne 0) { throw 'live/pack.cjs failed' }

    $godot = "$env:LOCALAPPDATA\Programs\Godot\Godot_v4.8-stable_mono_win64\Godot_v4.8-stable_mono_win64_console.exe"
    if (!(Test-Path -LiteralPath $godot)) { throw "Godot executable not found: $godot" }

    Write-Host 'Running the live art simulation checks'
    & $godot --headless --path live --script res://test_shift.gd
    if ($LASTEXITCODE -ne 0) { throw 'Godot art simulation check failed' }

    $meta = Get-Content -Raw -LiteralPath 'live/art_manifest.json' | ConvertFrom-Json
    if ($meta.viewport.width -ne 512 -or $meta.viewport.height -ne 336) {
        throw 'Unexpected art baseline viewport'
    }
    if ($meta.anchor -ne 'foot-contact') { throw 'Art baseline must use foot-contact anchors' }
    Write-Host "Art baseline verified, schema=$($meta.schema), version=$($meta.version)"
} finally {
    Pop-Location
}
