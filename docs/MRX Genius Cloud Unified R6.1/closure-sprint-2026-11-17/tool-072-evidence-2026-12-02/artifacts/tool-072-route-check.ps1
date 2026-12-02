$base = "http://127.0.0.1:3108"
$cases = @(
  @{ name = "en canonical"; url = "$base/en/smarttools/medical-monitoring/tool-072-systemic-inflammation-calculator"; expect = 200 },
  @{ name = "ar canonical"; url = "$base/ar/smarttools/medical-monitoring/tool-072-systemic-inflammation-calculator"; expect = 200 },
  @{ name = "legacy tool route"; url = "$base/smarttools/tool-072-systemic-inflammation-calculator"; expect = 308 },
  @{ name = "canonical without locale"; url = "$base/smarttools/medical-monitoring/tool-072-systemic-inflammation-calculator"; expect = 200 },
  @{ name = "unknown slug"; url = "$base/en/smarttools/medical-monitoring/tool-072-systemic-inflammation-calculator-typo"; expect = 404 }
)
$results = foreach ($case in $cases) {
  $headers = curl.exe -s -o NUL -D - --max-time 30 $case.url
  $statusLine = ($headers | Select-String "^HTTP/" | Select-Object -First 1).Line
  $status = if ($statusLine) { [int](($statusLine -split " ")[1]) } else { $null }
  $locationLine = ($headers | Select-String "^[Ll]ocation:" | Select-Object -First 1).Line
  $location = if ($locationLine) { ($locationLine -split ": ", 2)[1].Trim() } else { "" }
  [pscustomobject]@{
    name = $case.name
    url = $case.url
    expected = $case.expect
    status = $status
    pass = ($status -eq $case.expect)
    location = $location
  }
}
$results | ConvertTo-Json -Depth 4 | Tee-Object -FilePath "E:\MrXSteroid-worktrees\tool072-build\docs\MRX Genius Cloud Unified R6.1\closure-sprint-2026-11-17\tool-072-evidence-2026-12-02\logs\tool-072-route-check.json"
if ($results.Where({ -not $_.pass }).Count -gt 0) { exit 1 }
