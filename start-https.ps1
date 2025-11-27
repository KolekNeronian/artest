# PowerShell script to start HTTPS tunnel using ngrok

Write-Host "Setting up HTTPS tunnel for AR testing..." -ForegroundColor Cyan

# Check if Python server is running
$serverRunning = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue
if (-not $serverRunning) {
    Write-Host "Starting Python HTTP server on port 8000..." -ForegroundColor Yellow
    Start-Process python -ArgumentList "-m", "http.server", "8000" -WindowStyle Hidden
    Start-Sleep -Seconds 2
}

# Try to use ngrok via npx
Write-Host "`nStarting ngrok tunnel (this may take a moment)..." -ForegroundColor Cyan
Write-Host "Please wait for the HTTPS URL to appear below...`n" -ForegroundColor Yellow

try {
    # Run ngrok and capture output
    $ngrokProcess = Start-Process -FilePath "npx" -ArgumentList "--yes", "@ngrok/ngrok@latest", "http", "8000" -NoNewWindow -PassThru -RedirectStandardOutput "ngrok-output.txt" -RedirectStandardError "ngrok-error.txt"
    
    Start-Sleep -Seconds 5
    
    # Try to read ngrok web interface or output
    Write-Host "✅ ngrok is starting..." -ForegroundColor Green
    Write-Host "`n📱 To get your HTTPS URL:" -ForegroundColor Cyan
    Write-Host "   1. Open http://localhost:4040 in your browser" -ForegroundColor White
    Write-Host "   2. Look for the 'Forwarding' section" -ForegroundColor White
    Write-Host "   3. Copy the HTTPS URL (starts with https://)" -ForegroundColor White
    Write-Host "   4. Use that URL on your phone`n" -ForegroundColor White
    
    Write-Host "Or check the ngrok-output.txt file for the URL`n" -ForegroundColor Yellow
    
    Write-Host "Press Ctrl+C to stop ngrok when done.`n" -ForegroundColor Gray
    
} catch {
    Write-Host "Error starting ngrok: $_" -ForegroundColor Red
    Write-Host "`nAlternative: Use cloudflared instead:" -ForegroundColor Yellow
    Write-Host '  npx cloudflared tunnel --url http://localhost:8000' -ForegroundColor White
}

