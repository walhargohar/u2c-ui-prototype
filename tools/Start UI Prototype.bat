@echo off
setlocal

set "PORT=8787"
set "URL=http://127.0.0.1:%PORT%/"
set "ROOT=%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$port = [int]$env:PORT; " ^
  "$root = $env:ROOT; " ^
  "$url = $env:URL; " ^
  "$listener = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue; " ^
  "if (-not $listener) { " ^
  "  $python = (Get-Command py -ErrorAction SilentlyContinue); " ^
  "  if ($python) { " ^
  "    Start-Process -WindowStyle Hidden -FilePath $python.Source -ArgumentList @('-3','-m','http.server', $port, '--bind','0.0.0.0') -WorkingDirectory $root; " ^
  "  } else { " ^
  "    Start-Process -WindowStyle Hidden -FilePath 'python' -ArgumentList @('-m','http.server', $port, '--bind','0.0.0.0') -WorkingDirectory $root; " ^
  "  } " ^
  "  Start-Sleep -Milliseconds 700; " ^
  "} " ^
  "Start-Process $url"
