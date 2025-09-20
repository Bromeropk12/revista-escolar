# Script de PowerShell para probar la API
# Ejecutar con: .\test-api.ps1

Write-Host "🧪 Ejecutando pruebas de API..." -ForegroundColor Cyan

# Cargar variables de entorno desde .env.local
if (Test-Path ".env.local") {
    Write-Host "📄 Cargando variables de entorno..." -ForegroundColor Yellow
    $envContent = Get-Content ".env.local" -Raw
    $envLines = $envContent -split "`n"

    foreach ($line in $envLines) {
        if ($line -match "^\s*([^#][^=]+)=(.*)$") {
            $key = $matches[1].Trim()
            $value = $matches[2].Trim()
            [Environment]::SetEnvironmentVariable($key, $value)
            Write-Host "  ✅ $key" -ForegroundColor Green
        }
    }
} else {
    Write-Host "❌ Archivo .env.local no encontrado" -ForegroundColor Red
    exit 1
}

Write-Host "`n🚀 Ejecutando test-api.js..." -ForegroundColor Cyan
node test-api.js