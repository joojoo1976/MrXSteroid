# Tool 075 route verification. Canonical route renders 200; legacy flat route 308-redirects.
param([string]$BaseUrl = 'http://127.0.0.1:3015', [string]$OutFile = 'route-check.json')

$ErrorActionPreference = "Stop"
$cases = @(
  'canonical-en|/smarttools/medical-monitoring/tool-075-arterial-health-manager|200|',
  'canonical-ar|/ar/smarttools/medical-monitoring/tool-075-arterial-health-manager|200|',
  'legacy-en|/smarttools/tool-075-arterial-health-manager|308|/smarttools/medical-monitoring/tool-075-arterial-health-manager',
  'legacy-ar|/ar/smarttools/tool-075-arterial-health-manager|308|/smarttools/medical-monitoring/tool-075-arterial-health-manager',
  'previous-tool|/smarttools/medical-monitoring/tool-074-blood-pressure-tracker|200|',
  'next-tool|/smarttools/medical-monitoring/tool-076-blood-viscosity-calculator|200|'
)

$results = @()
$failures = 0
foreach ($line in $cases) {
  $parts = $line.Split("|")
  $request = [System.Net.HttpWebRequest]::Create($BaseUrl + $parts[1])
  $request.AllowAutoRedirect = $false
  $request.Method = 'GET'
  try { $response = $request.GetResponse() } catch [System.Net.WebException] { $response = $_.Exception.Response }
  $status = [int]$response.StatusCode
  $location = $response.Headers['Location']
  $response.Close()
  $ok = $status -eq [int]$parts[2]
  if ($parts[3] -ne '' -and $location -notlike ('*' + $parts[3])) { $ok = $false }
  if (-not $ok) { $failures++ }
  $results += [pscustomobject]@{
    name = $parts[0]
    path = $parts[1]
    status = $status
    expected = [int]$parts[2]
    location = $location
    pass = $ok
  }
}

$summary = [pscustomobject]@{ tool = 'mrx.tool.075-arterial-health-manager'; base = $BaseUrl; cases = $results; passed = ($results.Count - $failures); total = $results.Count; exit = $failures }
$summary | ConvertTo-Json -Depth 5 | Out-File -Encoding utf8 $OutFile
$results | ForEach-Object { "{0} {1} -> {2} (expected {3}) {4}" -f $_.name, $_.path, $_.status, $_.expected, $(if ($_.pass) { "PASS" } else { "FAIL" }) }
"ROUTE_RESULT={0}/{1}" -f ($results.Count - $failures), $results.Count
if ($failures -gt 0) { exit 1 } else { exit 0 }
