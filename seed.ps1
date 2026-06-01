# seed.ps1 — Upload existing scan data to Cloudflare KV
#
# Prerequisites:
#   1. npm install -g wrangler
#   2. wrangler login
#   3. Set $NamespaceId below to your KV namespace ID
#      (find it at: Cloudflare dashboard → Workers & Pages → KV)
#
# Usage:
#   .\seed.ps1

param(
  [string]$NamespaceId = "YOUR_KV_NAMESPACE_ID"
)

if ($NamespaceId -eq "YOUR_KV_NAMESPACE_ID") {
  Write-Error "Set the -NamespaceId parameter or edit this script with your KV namespace ID."
  exit 1
}

$files = @(
  @{ Key = "scan:SCAN_001";        Path = "scans\scan_2026_06_01.json" },
  @{ Key = "scan:SCAN_002";        Path = "scans\scan_2026_06_01_002.json" },
  @{ Key = "tracker:SCAN_001";     Path = "tracker\tracker_2026_06_01.json" },
  @{ Key = "tracker:SCAN_002";     Path = "tracker\tracker_2026_06_01_002.json" },
  @{ Key = "leaderboard:latest";   Path = "analyst_performance\leaderboard.json" }
)

foreach ($f in $files) {
  if (-not (Test-Path $f.Path)) {
    Write-Warning "Skipping $($f.Path) — file not found"
    continue
  }
  Write-Host "Uploading $($f.Key) ..." -NoNewline
  wrangler kv key put $f.Key --path $f.Path --namespace-id $NamespaceId
  Write-Host " done"
}

# Set the scan index and current pointer
Write-Host "Setting scan_index ..." -NoNewline
wrangler kv key put "scan_index" '["SCAN_001","SCAN_002"]' --namespace-id $NamespaceId
Write-Host " done"

Write-Host "Setting current_scan ..." -NoNewline
wrangler kv key put "current_scan" "SCAN_002" --namespace-id $NamespaceId
Write-Host " done"

Write-Host ""
Write-Host "Seed complete. Your KV namespace now has SCAN_001 and SCAN_002 data."
