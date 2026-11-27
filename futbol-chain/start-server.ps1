$ErrorActionPreference = 'Continue'
$port = 3000
$root = Join-Path $PSScriptRoot 'public'

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()

Write-Host "===================================================" -ForegroundColor Green
Write-Host "  FutbolChain AI activo en http://localhost:$port" -ForegroundColor Green
Write-Host "  Sirviendo archivos desde: $root" -ForegroundColor Cyan
Write-Host "  (Cierra esta ventana para detener el servidor)" -ForegroundColor Yellow
Write-Host "===================================================" -ForegroundColor Green

Start-Process "http://localhost:$port"

while ($listener.IsListening) {
  try {
    $ctx = $listener.GetContext()
    $rel = $ctx.Request.Url.LocalPath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($rel)) {
      $rel = 'index.html'
    }

    $file = Join-Path $root $rel

    if (Test-Path $file -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($file).ToLower()
      $mime = switch ($ext) {
        '.html' { 'text/html; charset=utf-8' }
        '.css'  { 'text/css; charset=utf-8' }
        '.js'   { 'application/javascript; charset=utf-8' }
        '.json' { 'application/json; charset=utf-8' }
        '.svg'  { 'image/svg+xml' }
        '.png'  { 'image/png' }
        '.ico'  { 'image/x-icon' }
        default { 'application/octet-stream' }
      }
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $ctx.Response.StatusCode = 200
      $ctx.Response.ContentType = $mime
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $ctx.Response.StatusCode = 404
    }
    $ctx.Response.Close()
  } catch {
    Write-Host "Aviso: $_" -ForegroundColor DarkGray
  }
}
