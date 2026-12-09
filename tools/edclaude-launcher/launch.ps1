# Ed Claude launcher - handles edclaude:// links from the dobbles.ai hub.
# Opens claude.ai in a dedicated Chrome profile per Claude account, so each
# profile stays signed into its own account. Chrome creates the profile folder
# the first time it is launched; sign in to the right account once per profile.
param([string]$Uri = "")

# Only these three keys are accepted; anything else is ignored.
$profiles = @{
    "ed"      = "Claude-Ed"
    "edultra" = "Claude-EdUltra"
    "ed2"     = "Claude-Ed2"
}

$key = ($Uri -replace '^edclaude:(//)?', '').Trim('/', ' ').ToLower()
if (-not $profiles.ContainsKey($key)) { exit 1 }

$candidates = @(
    (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),
    (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe')
)
$chrome = $candidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $chrome) { exit 2 }

Start-Process -FilePath $chrome -ArgumentList @("--profile-directory=$($profiles[$key])", "https://claude.ai/new")
