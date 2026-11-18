# One command: powershell -ExecutionPolicy Bypass -File .\check-ai-rules.ps1
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$source = Get-ChildItem -Path $root -Filter '*TOKEN*.md' -File | Select-Object -First 1
$entries = @('AGENTS.md', 'CODEBUDDY.md', '.trae/rules/project_rules.md')
$bad = 0

if (-not $source) {
    Write-Host '[MISSING] token rules source (*TOKEN*.md)'
    exit 1
}

$names = @('PROJECT_MAP.md', $source.Name)
foreach ($e in $entries) {
    $p = Join-Path $root $e
    if (-not (Test-Path $p)) {
        Write-Host "[MISSING] $e"
        $bad++
        continue
    }
    $text = [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8)
    foreach ($n in $names) {
        if (-not $text.Contains($n)) {
            Write-Host "[BAD POINTER] $e -> missing $n"
            $bad++
        }
    }
}

if ($bad -eq 0) {
    Write-Host "[OK] 3 entries point to $($source.Name) + PROJECT_MAP.md"
} else {
    Write-Host "[FAIL] $bad issue(s)"
}
exit $bad
