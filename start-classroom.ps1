param(
    [switch]$TeacherOnly,
    [ValidateRange(1024, 65535)][int]$Port = 8787
)

$ErrorActionPreference = 'Stop'
$nodeCommand = Get-Command node -CommandType Application -ErrorAction SilentlyContinue
if (-not $nodeCommand) { throw '找不到 Node.js。請先安裝 Node.js LTS，再開啟 PowerShell。' }
$nodeVersion = & $nodeCommand.Source --version
if ($nodeVersion -notmatch '^v(\d+)' -or [int]$Matches[1] -lt 20) {
    throw '請使用 Node.js 20 以上的版本。'
}

$studioEnv = @{
    OPENAI_API_KEY = $env:OPENAI_API_KEY
    STUDIO_HOST = $env:STUDIO_HOST
    STUDIO_CLASS_CODE = $env:STUDIO_CLASS_CODE
    PORT = $env:PORT
}
try {
    if (-not $env:OPENAI_API_KEY) {
        $entry = Read-Host '請貼上 OpenAI API 金鑰，畫面會遮住輸入' -AsSecureString
        $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($entry)
        try {
            $env:OPENAI_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer).Trim()
        } finally {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
            $entry.Dispose()
        }
    }
    if (-not $env:OPENAI_API_KEY -or -not $env:OPENAI_API_KEY.StartsWith('sk-')) {
        throw '金鑰格式不符。請回 OpenAI API 平台確認後再執行。'
    }

    $env:PORT = [string]$Port
    $env:STUDIO_HOST = if ($TeacherOnly) { '127.0.0.1' } else { '0.0.0.0' }
    $env:STUDIO_CLASS_CODE = if ($TeacherOnly) { $null } else {
        [guid]::NewGuid().ToString('N').Substring(0, 8).ToUpperInvariant()
    }

    Write-Host "老師本機網址 http://127.0.0.1:$Port/illustrator/studio.html?live=1"
    if (-not $TeacherOnly) {
        $addresses = [Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
            Where-Object { $_.OperationalStatus -eq 'Up' -and $_.NetworkInterfaceType -ne 'Loopback' } |
            ForEach-Object { $_.GetIPProperties().UnicastAddresses } |
            Where-Object { $_.Address.AddressFamily -eq 'InterNetwork' -and $_.Address.ToString() -notlike '169.254.*' } |
            ForEach-Object { $_.Address.ToString() } |
            Sort-Object -Unique
        foreach ($address in $addresses) {
            Write-Host "校內候選網址 http://${address}:$Port/illustrator/studio.html?live=1"
        }
        Write-Host "這一堂課的班級碼 $env:STUDIO_CLASS_CODE"
    }
    Write-Host '看到「地景繪圖室已啟動」後再開啟網址。下課按 Ctrl+C 停止服務。'
    & $nodeCommand.Source (Join-Path $PSScriptRoot 'serve-illustrator.mjs')
    if ($LASTEXITCODE -ne 0) { throw "生圖服務已停止，Node.js 結束代碼 $LASTEXITCODE。" }
} finally {
    foreach ($name in $studioEnv.Keys) {
        [Environment]::SetEnvironmentVariable($name, $studioEnv[$name], 'Process')
    }
}
