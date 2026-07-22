# codex-vc-setup.ps1
# Auto-provision the VC Codex provider + API key on Windows WITHOUT Git Bash.
# Works on Windows PowerShell 5.1+ and PowerShell 7+. No python/jq/node/curl
# required -- pure PowerShell + .NET. This is the Windows-native mirror of
# codex-vc-setup.sh (macOS / Linux / Git Bash).
#
#   provider : VC        (base_url https://td.geeknow.top/v1, wire_api responses)
#   model    : gpt-5.5
#   auth     : OPENAI_API_KEY in ~/.codex/auth.json  +  requires_openai_auth = true
#
# The API key is detected automatically (OPENAI_API_KEY env -> existing
# ~/.codex/auth.json -> interactive prompt) and merged into ~/.codex/auth.json.
# Other auth.json fields (e.g. ChatGPT OAuth tokens) are preserved.
#
# Usage (from PowerShell):
#   powershell -ExecutionPolicy Bypass -File .\codex-vc-setup.ps1
#   powershell -ExecutionPolicy Bypass -File .\codex-vc-setup.ps1 -SmokeOnly
#   powershell -ExecutionPolicy Bypass -File .\codex-vc-setup.ps1 -NoSmoke
#   powershell -ExecutionPolicy Bypass -File .\codex-vc-setup.ps1 -Restore
#
# Optional environment variables:
#   OPENAI_API_KEY   API key to use (falls back to ~/.codex/auth.json).
#   VC_BASE_URL      Defaults to https://td.geeknow.top/v1
#   VC_MODEL         Defaults to gpt-5.5
#   CODEX_HOME       Defaults to $HOME\.codex

[CmdletBinding()]
param(
  [switch]$Restore,
  [switch]$SmokeOnly,
  [switch]$NoSmoke,
  [switch]$WithChatGPT,
  [switch]$ChatGPTOnly,
  [switch]$Help
)

$ErrorActionPreference = 'Stop'

# Modern APIs require TLS 1.2; Windows PowerShell 5.1 defaults to TLS 1.0/1.1.
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch { }

$DEFAULT_BASE_URL = "https://td.geeknow.top/v1"
$DEFAULT_MODEL    = "gpt-5.5"
$PROVIDER_NAME    = "VC"
$MARKER_START     = "# >>> codex-vc-provider >>>"
$MARKER_END       = "# <<< codex-vc-provider <<<"

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Show-Usage {
  Write-Host @"
Auto-configure the VC model provider and API key for Codex Desktop / Codex CLI.
Windows-native (no Git Bash / python / node needed).

Options:
  -SmokeOnly   Only test the key against the provider; do not modify config.
  -NoSmoke     Install without running the API smoke test.
  -WithChatGPT Also download & run the ChatGPT desktop app installer (Windows Store).
  -ChatGPTOnly Only install the ChatGPT desktop app; do not touch Codex config.
  -Restore     Restore the first pre-install ~/.codex/config.toml backup.
  -Help        Show this help.

Optional environment variables:
  OPENAI_API_KEY   API key to use (falls back to ~/.codex/auth.json).
  VC_BASE_URL      Defaults to https://td.geeknow.top/v1
  VC_MODEL         Defaults to gpt-5.5
  CODEX_HOME       Defaults to `$HOME\.codex
"@
}

# Restrict a file to the current user (+ SYSTEM + Administrators). The Windows
# equivalent of `chmod 600`. Locale-independent via SIDs. Best-effort.
function Set-PrivateFile {
  param([string]$Path)
  try {
    $sid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
    & icacls $Path /inheritance:r /grant:r "*${sid}:(F)" "*S-1-5-18:(F)" "*S-1-5-32-544:(F)" 2>&1 | Out-Null
  } catch { }
}

# Print the existing OPENAI_API_KEY from auth.json (empty string if none).
function Read-AuthKey {
  param([string]$AuthFile)
  if (Test-Path -LiteralPath $AuthFile) {
    try {
      $raw = Get-Content -LiteralPath $AuthFile -Raw -Encoding UTF8
      if ($raw -and $raw.Trim()) {
        $obj = $raw | ConvertFrom-Json
        $prop = $obj.PSObject.Properties["OPENAI_API_KEY"]
        if ($prop) { return [string]$prop.Value }
      }
    } catch { }
  }
  return ""
}

# Merge the key into auth.json, preserving any other fields (tokens, etc.).
function Write-AuthKey {
  param([string]$AuthFile, [string]$Key)
  $dir = Split-Path -Parent $AuthFile
  if ($dir -and -not (Test-Path -LiteralPath $dir)) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
  }
  $obj = $null
  if (Test-Path -LiteralPath $AuthFile) {
    try {
      $raw = Get-Content -LiteralPath $AuthFile -Raw -Encoding UTF8
      if ($raw -and $raw.Trim()) { $obj = $raw | ConvertFrom-Json }
    } catch { $obj = $null }
  }
  if (-not $obj) { $obj = New-Object PSCustomObject }
  $prop = $obj.PSObject.Properties["OPENAI_API_KEY"]
  if ($prop) { $obj.OPENAI_API_KEY = $Key }
  else { $obj | Add-Member -MemberType NoteProperty -Name "OPENAI_API_KEY" -Value $Key }
  $json = $obj | ConvertTo-Json -Depth 20
  [System.IO.File]::WriteAllText($AuthFile, $json + "`n", $Utf8NoBom)
  Set-PrivateFile $AuthFile
}

function Read-ApiKey {
  param([string]$AuthFile)
  $key = $env:OPENAI_API_KEY
  if (-not $key) { $key = Read-AuthKey $AuthFile }
  if ($key) { return $key }
  if (-not [Console]::IsInputRedirected) {
    $sec = Read-Host "Enter your API key (input hidden)" -AsSecureString
    $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
    try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
  }
  throw "No API key found. Set OPENAI_API_KEY, add it to $AuthFile, or run interactively."
}

# Returns $true on HTTP 200, $false otherwise.
function Invoke-SmokeTest {
  param([string]$Key, [string]$BaseUrl, [string]$Model)
  $payload = @{
    model             = $Model
    input             = "Reply with only: connected"
    max_output_tokens = 32
    stream            = $false
  } | ConvertTo-Json -Compress
  $code = 0
  $errBody = ""
  try {
    $resp = Invoke-WebRequest -Uri "$BaseUrl/responses" -Method Post `
      -ContentType "application/json" -Headers @{ Authorization = "Bearer $Key" } `
      -Body $payload -TimeoutSec 180 -UseBasicParsing
    $code = [int]$resp.StatusCode
  } catch {
    if ($_.Exception.Response) {
      $code = [int]$_.Exception.Response.StatusCode
      try {
        $sr = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errBody = $sr.ReadToEnd()
      } catch { }
    }
  }
  if ($code -ne 200) {
    Write-Host "Provider /responses smoke failed: HTTP $code" -ForegroundColor Red
    if ($errBody) { Write-Host ($errBody.Substring(0, [Math]::Min(1000, $errBody.Length))) -ForegroundColor DarkRed }
    Write-Host "No Codex config was changed."
    return $false
  }
  Write-Host "Provider API smoke passed for base URL: $BaseUrl" -ForegroundColor Green
  return $true
}

# Download the ChatGPT desktop app (Microsoft Store) installer to the temp dir
# and run it. The URL serves Microsoft's Authenticode-signed StoreInstaller.exe;
# we verify the PE header and the Microsoft signature before launching it.
function Install-ChatGPTApp {
  param([string]$TempDir = $env:TEMP)
  $url = "https://get.microsoft.com/installer/download/9PLM9XGG6VKS?cid=website_cta_psi"
  $exe = Join-Path $TempDir "ChatGPT-Installer.exe"
  Write-Host "Downloading ChatGPT desktop installer..."
  Invoke-WebRequest -Uri $url -OutFile $exe -UseBasicParsing -UserAgent "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
  $b = [System.IO.File]::ReadAllBytes($exe)
  if ($b.Length -lt 2 -or $b[0] -ne 0x4D -or $b[1] -ne 0x5A) { throw "Downloaded file is not a Windows executable." }
  $sig = Get-AuthenticodeSignature $exe
  if ($sig.Status -ne "Valid" -or $sig.SignerCertificate.Subject -notmatch "Microsoft Corporation") {
    throw "Installer signature check failed (status=$($sig.Status), signer=$($sig.SignerCertificate.Subject)). Aborting."
  }
  Write-Host ("Verified Microsoft-signed installer ({0} bytes) -> {1}" -f $b.Length, $exe) -ForegroundColor Green
  # Install: winget is the reliable silent path; the downloaded exe is the fallback.
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Host "Installing via winget (silent)..."
    winget install --id 9PLM9XGG6VKS --source msstore --silent --accept-package-agreements --accept-source-agreements
  } else {
    Write-Host "winget not found; launching the downloaded installer (a window may appear)..."
    $p = Start-Process -FilePath $exe -Wait -PassThru
    Write-Host "ChatGPT installer exited with code $($p.ExitCode)."
  }
}

# Rewrite config.toml: drop any managed marker block + any pre-existing
# [model_providers.VC] table, upsert top-level model/model_provider, append one
# fresh provider block. Written UTF-8 without BOM so the TOML parser is happy.
function Update-CodexConfig {
  param([string]$ConfigFile, [string]$Provider, [string]$BaseUrl, [string]$Model, [string]$MStart, [string]$MEnd)

  $raw = @()
  if (Test-Path -LiteralPath $ConfigFile) { $raw = @(Get-Content -LiteralPath $ConfigFile -Encoding UTF8) }

  $kept = New-Object System.Collections.Generic.List[string]
  $inMarker = $false
  $skip = $false
  $prefix = "model_providers.$Provider"
  foreach ($line in $raw) {
    if ($line.Contains($MStart)) { $inMarker = $true; continue }
    if ($inMarker) { if ($line.Contains($MEnd)) { $inMarker = $false }; continue }
    $s = $line.TrimStart()
    if ($s.StartsWith("[")) {
      $body = $s.Substring(1)
      if ($body.StartsWith($prefix) -and $body.Length -gt $prefix.Length) {
        $c = $body.Substring($prefix.Length, 1)
        if ($c -eq "]" -or $c -eq ".") { $skip = $true; continue }
      }
      $skip = $false
    }
    if (-not $skip) { $kept.Add($line) }
  }

  # trim trailing blank lines
  while ($kept.Count -gt 0 -and $kept[$kept.Count - 1] -match '^\s*$') { $kept.RemoveAt($kept.Count - 1) }

  # locate first table header
  $first = $kept.Count
  for ($i = 0; $i -lt $kept.Count; $i++) {
    if ($kept[$i].TrimStart().StartsWith("[")) { $first = $i; break }
  }

  # upsert top-level model / model_provider within the header region
  $out = New-Object System.Collections.Generic.List[string]
  $hm = $false; $hp = $false
  for ($i = 0; $i -lt $first; $i++) {
    $l = $kept[$i]
    if ($l -match '^\s*model\s*=') {
      if (-not $hm) { $out.Add("model = `"$Model`""); $hm = $true }
      continue
    } elseif ($l -match '^\s*model_provider\s*=') {
      if (-not $hp) { $out.Add("model_provider = `"$Provider`""); $hp = $true }
      continue
    }
    $out.Add($l)
  }
  if (-not $hp) { $out.Insert(0, "model_provider = `"$Provider`"") }
  if (-not $hm) { $out.Insert(0, "model = `"$Model`"") }
  for ($i = $first; $i -lt $kept.Count; $i++) { $out.Add($kept[$i]) }

  # append one fresh provider block
  $out.Add("")
  $out.Add($MStart)
  $out.Add("# VC provider (auto-configured). API key is read from ~/.codex/auth.json.")
  $out.Add("[model_providers.$Provider]")
  $out.Add("base_url = `"$BaseUrl`"")
  $out.Add("name = `"$Provider`"")
  $out.Add("requires_openai_auth = true")
  $out.Add("wire_api = `"responses`"")
  $out.Add($MEnd)

  [System.IO.File]::WriteAllLines($ConfigFile, $out.ToArray(), $Utf8NoBom)
  Set-PrivateFile $ConfigFile
}

function Restore-Config {
  param([string]$CodexHome)
  $backup = Join-Path $CodexHome "backups\config.toml.pre-vc-original.bak"
  if (-not (Test-Path -LiteralPath $backup)) { throw "No pre-install backup found at $backup" }
  Copy-Item -LiteralPath $backup -Destination (Join-Path $CodexHome "config.toml") -Force
  Write-Host "Restored Codex config from: $backup" -ForegroundColor Green
  Write-Host "Note: ~/.codex/auth.json was left untouched. Restart Codex Desktop."
}

function Install-Provider {
  param([string]$CodexHome, [string]$ApiKey, [string]$BaseUrl, [string]$Model, [bool]$RunSmoke)
  $configFile = Join-Path $CodexHome "config.toml"
  $authFile = Join-Path $CodexHome "auth.json"
  $backupDir = Join-Path $CodexHome "backups"
  $originalBackup = Join-Path $backupDir "config.toml.pre-vc-original.bak"

  if ($RunSmoke) {
    Write-Host "Testing API key before changing Codex config..."
    if (-not (Invoke-SmokeTest $ApiKey $BaseUrl $Model)) { throw "Smoke test failed. No Codex config was changed." }
  }

  New-Item -ItemType Directory -Force -Path $CodexHome, $backupDir | Out-Null
  if (-not (Test-Path -LiteralPath $configFile)) { New-Item -ItemType File -Path $configFile | Out-Null }
  $timestamp = Get-Date -Format "yyyyMMddHHmmss"
  if (-not (Test-Path -LiteralPath $originalBackup)) { Copy-Item -LiteralPath $configFile -Destination $originalBackup -Force }
  Copy-Item -LiteralPath $configFile -Destination (Join-Path $backupDir "config.toml.pre-vc-$timestamp.bak") -Force

  Write-AuthKey $authFile $ApiKey
  Update-CodexConfig -ConfigFile $configFile -Provider $PROVIDER_NAME -BaseUrl $BaseUrl -Model $Model -MStart $MARKER_START -MEnd $MARKER_END

  Write-Host ""
  Write-Host "VC provider installed and API key configured." -ForegroundColor Green
  Write-Host ""
  Write-Host "Files written:"
  Write-Host "  $configFile   (model_provider = `"VC`", model = `"$Model`")"
  Write-Host "  $authFile     (OPENAI_API_KEY set; other fields preserved)"
  Write-Host ""
  Write-Host "Backup:"
  Write-Host "  $originalBackup"
  Write-Host ""
  Write-Host "Restart Codex Desktop, then test with:  Reply with only: connected"
  Write-Host "Manual rollback:  re-run with  -Restore"
}

# ---- main -------------------------------------------------------------------
if ($Help) { Show-Usage; exit 0 }

$CodexHome = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME ".codex" }
$BaseUrl = if ($env:VC_BASE_URL) { $env:VC_BASE_URL } elseif ($env:OPENAI_BASE_URL) { $env:OPENAI_BASE_URL } else { $DEFAULT_BASE_URL }
$Model = if ($env:VC_MODEL) { $env:VC_MODEL } else { $DEFAULT_MODEL }

try {
  if ($ChatGPTOnly) { Install-ChatGPTApp; exit 0 }
  if ($Restore) { Restore-Config $CodexHome; exit 0 }

  $authFile = Join-Path $CodexHome "auth.json"
  $apiKey = Read-ApiKey $authFile

  if ($SmokeOnly) {
    $ok = Invoke-SmokeTest $apiKey $BaseUrl $Model
    exit $(if ($ok) { 0 } else { 1 })
  }

  Install-Provider -CodexHome $CodexHome -ApiKey $apiKey -BaseUrl $BaseUrl -Model $Model -RunSmoke (-not $NoSmoke)
  if ($WithChatGPT) { Install-ChatGPTApp }
  exit 0
} catch {
  Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}
