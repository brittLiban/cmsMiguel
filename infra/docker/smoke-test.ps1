$ErrorActionPreference = "Stop"

$baseUrl = "http://localhost:8080"
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession

Write-Host "Checking storefront..."
$homeResponse = Invoke-WebRequest -Uri "$baseUrl/" -UseBasicParsing
if ($homeResponse.StatusCode -ne 200) {
  throw "Storefront check failed"
}

Write-Host "Checking API health..."
$health = Invoke-WebRequest -Uri "$baseUrl/api/health" -UseBasicParsing
$healthJson = $health.Content | ConvertFrom-Json
if ($healthJson.status -ne "ok") {
  throw "API health check failed"
}

Write-Host "Logging in as seeded admin..."
Invoke-WebRequest `
  -Uri "$baseUrl/api/auth/login" `
  -Method POST `
  -WebSession $session `
  -ContentType "application/json" `
  -Body '{"email":"admin@example.com","password":"change-me-now"}' `
  -UseBasicParsing | Out-Null

Write-Host "Checking admin stats..."
$stats = Invoke-WebRequest -Uri "$baseUrl/api/admin/stats" -WebSession $session -UseBasicParsing
$statsJson = $stats.Content | ConvertFrom-Json

Write-Host "Smoke test passed."
Write-Host ("Orders: {0}, Customers: {1}, PublishedBooks: {2}" -f $statsJson.totalOrders, $statsJson.customerCount, $statsJson.publishedBookCount)
