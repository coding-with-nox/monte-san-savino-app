# Avvia lo stack demo LOCALE (docker-compose.demo.yml): app su http://localhost:5174 con i dati di
# docker/postgres/demo/populate_demo.sql. Non tocca lo stack di sviluppo e non usa .env.
#   .\start.demo.ps1          avvia (i dati demo si caricano solo la prima volta, su database vuoto)
#   .\start.demo.ps1 -Reset   cancella i dati demo e li ricarica da zero
#   .\start.demo.ps1 -Stop    ferma lo stack demo (i dati restano)
param(
    [switch]$Reset,
    [switch]$Stop
)

$root = $PSScriptRoot
$compose = @("compose", "-f", "docker-compose.demo.yml")

$dockerInfo = docker info 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "ERRORE: Docker non risponde. Avvia Docker Desktop e riprova." -ForegroundColor Red
    Write-Host ""
    exit 1
}

Push-Location $root
try {
    if ($Stop) {
        docker @compose stop
        Write-Host "Stack demo fermato." -ForegroundColor Yellow
        exit 0
    }

    if ($Reset) {
        Write-Host "Cancello i dati demo..." -ForegroundColor Yellow
        docker @compose down -v
    }

    Write-Host "Avvio lo stack demo (la prima volta installa le dipendenze: qualche minuto)..."
    docker @compose up -d
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERRORE: avvio non riuscito. Log: docker compose -f docker-compose.demo.yml logs" -ForegroundColor Red
        exit 1
    }

    $url = "http://localhost:5174"
    $ready = $false
    for ($i = 0; $i -lt 200; $i++) {
        try {
            $res = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 3
            if ($res.StatusCode -eq 200) { $ready = $true; break }
        }
        catch { }
        Start-Sleep -Seconds 3
    }

    docker @compose logs db-demo --no-log-prefix --tail 2
    if ($ready) {
        Write-Host ""
        Write-Host "Demo pronta: $url" -ForegroundColor Green
        Write-Host "Accesso: admin@contest.it / Admin123!  (tutti gli account: docs/demo-data.md)" -ForegroundColor Green
    }
    else {
        Write-Host "ERRORE: $url non risponde. Log: docker compose -f docker-compose.demo.yml logs frontend" -ForegroundColor Red
        exit 1
    }
}
finally {
    Pop-Location
}
