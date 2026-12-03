param(
  [int]$Port = 8080,
  [string]$Root = $PSScriptRoot
)

$ErrorActionPreference = 'Stop'

$mimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
}

$listener = $null
$boundPort = $null

for ($p = $Port; $p -lt ($Port + 20); $p++) {
  try {
    $tryListener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $p)
    $tryListener.Start()
    $listener = $tryListener
    $boundPort = $p
    break
  } catch {
    try { if ($tryListener) { $tryListener.Stop() } } catch {}
  }
}

if (-not $boundPort) {
  throw "Could not bind any port starting at $Port."
}

$rootFull = [IO.Path]::GetFullPath($Root)
Write-Output "LISTENING http://localhost:$boundPort/ serving $rootFull"

function Send-HttpResponse {
  param(
    [System.IO.Stream]$Stream,
    [int]$StatusCode,
    [string]$StatusText,
    [string]$ContentType,
    [byte[]]$Body
  )
  $header = "HTTP/1.1 $StatusCode $StatusText`r`nContent-Type: $ContentType`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`nCache-Control: no-cache`r`n`r`n"
  $headerBytes = [Text.Encoding]::ASCII.GetBytes($header)
  $Stream.Write($headerBytes, 0, $headerBytes.Length)
  if ($Body.Length -gt 0) {
    $Stream.Write($Body, 0, $Body.Length)
  }
  $Stream.Flush()
}

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 5000
      $client.SendTimeout = 5000
      $stream = $client.GetStream()
      $reader = New-Object System.IO.StreamReader($stream, [Text.Encoding]::ASCII, $false, 1024, $true)
      $requestLine = $reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($requestLine)) {
        $client.Close()
        continue
      }

      # Drain headers
      while ($true) {
        $line = $reader.ReadLine()
        if ([string]::IsNullOrEmpty($line)) { break }
      }

      $parts = $requestLine.Split(' ')
      if ($parts.Length -lt 2) {
        Send-HttpResponse -Stream $stream -StatusCode 400 -StatusText 'Bad Request' -ContentType 'text/plain' -Body ([Text.Encoding]::UTF8.GetBytes('Bad Request'))
        continue
      }

      $rawUrl = $parts[1]
      $pathOnly = ($rawUrl -split '\?')[0]
      $relPath = [Uri]::UnescapeDataString($pathOnly).TrimStart('/')
      if ([string]::IsNullOrWhiteSpace($relPath)) {
        $relPath = 'index.html'
      }

      $candidate = [IO.Path]::GetFullPath((Join-Path $rootFull $relPath))
      if (-not $candidate.StartsWith($rootFull, [StringComparison]::OrdinalIgnoreCase)) {
        Send-HttpResponse -Stream $stream -StatusCode 403 -StatusText 'Forbidden' -ContentType 'text/plain' -Body ([Text.Encoding]::UTF8.GetBytes('Forbidden'))
        continue
      }

      if (Test-Path -LiteralPath $candidate -PathType Container) {
        $candidate = Join-Path $candidate 'index.html'
      }

      if (Test-Path -LiteralPath $candidate -PathType Leaf) {
        $ext = [IO.Path]::GetExtension($candidate).ToLowerInvariant()
        $ctype = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
        $bytes = [IO.File]::ReadAllBytes($candidate)
        Send-HttpResponse -Stream $stream -StatusCode 200 -StatusText 'OK' -ContentType $ctype -Body $bytes
      } else {
        Send-HttpResponse -Stream $stream -StatusCode 404 -StatusText 'Not Found' -ContentType 'text/plain' -Body ([Text.Encoding]::UTF8.GetBytes('404 Not Found'))
      }
    } catch {
      # Ignore transient client disconnects
    } finally {
      try { $client.Close() } catch {}
    }
  }
} finally {
  if ($listener) { $listener.Stop() }
}
