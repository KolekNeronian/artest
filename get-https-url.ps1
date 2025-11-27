# Script to get HTTPS URL from ngrok

Write-Host "`nChecking for ngrok tunnel...`n" -ForegroundColor Cyan

$maxAttempts = 10
$attempt = 0

while ($attempt -lt $maxAttempts) {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:4040/api/tunnels" -ErrorAction Stop
        $httpsUrl = ($response.tunnels | Where-Object { $_.proto -eq 'https' } | Select-Object -First 1).public_url
        
        if ($httpsUrl) {
            Write-Host "HTTPS URL found!`n" -ForegroundColor Green
            Write-Host "Use this URL on your phone:" -ForegroundColor Cyan
            Write-Host "   $httpsUrl`n" -ForegroundColor White -BackgroundColor DarkGreen
            Write-Host "This URL is HTTPS and will work for AR testing!`n" -ForegroundColor Green
            exit 0
        }
    } catch {
        # ngrok not ready yet
    }
    
    $attempt++
    Write-Host "⏳ Waiting for ngrok to start... ($attempt/$maxAttempts)" -ForegroundColor Yellow
    Start-Sleep -Seconds 2
}

Write-Host "`n❌ Could not find ngrok tunnel.`n" -ForegroundColor Red
Write-Host "Please make sure ngrok is running:" -ForegroundColor Yellow
Write-Host "  npx @ngrok/ngrok@latest http 8000`n" -ForegroundColor White
Write-Host "Or check the ngrok dashboard at: http://localhost:4040`n" -ForegroundColor Cyan

