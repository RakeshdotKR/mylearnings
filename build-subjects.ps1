$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
$subjectsDir = Join-Path $root "subjects"
$outFile = Join-Path $root "subjects.js"

if (-not (Test-Path -LiteralPath $subjectsDir)) {
    Write-Error "Folder not found: $subjectsDir"
    exit 1
}

$files = Get-ChildItem -LiteralPath $subjectsDir -File -Filter *.md | Sort-Object Name

$entries = foreach ($f in $files) {
    $id = [System.IO.Path]::GetFileNameWithoutExtension($f.Name)
    $base = $id -replace '[-_]+', ' '
    $name = ($base -split '\s+' | ForEach-Object {
        if ($_.Length -eq 0) { $_ }
        elseif ($_.Length -eq 1) { $_.ToUpper() }
        else { $_.Substring(0, 1).ToUpper() + $_.Substring(1).ToLower() }
    }) -join ' '
    [pscustomobject]@{
        id   = $id
        name = $name
        file = "subjects/$($f.Name)"
    }
}

$entries = $entries | Sort-Object { $_.name.ToLower() }

$lines = foreach ($e in $entries) {
    '  {{ id: "{0}", name: "{1}", file: "{2}" }}' -f `
        $e.id.Replace('"', '\"'),
        $e.name.Replace('"', '\"'),
        $e.file.Replace('"', '\"')
}

$sb = [System.Text.StringBuilder]::new()
[void]$sb.AppendLine('window.SUBJECTS = [')
if ($lines) {
    [void]$sb.AppendLine(($lines -join ",`n"))
}
[void]$sb.AppendLine('];')

[System.IO.File]::WriteAllText($outFile, $sb.ToString(), [System.Text.UTF8Encoding]::new($false))

Write-Host "Wrote $(@($entries).Count) subject(s) to subjects.js"
$entries | ForEach-Object { Write-Host "  - $($_.name)  ($($_.file))" }
