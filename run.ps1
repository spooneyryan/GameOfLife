# Run Game of Life locally at http://localhost:5062.
#
#   .\run.ps1            dotnet watch, rebuilds on save
#   .\run.ps1 -NoWatch   plain dotnet run
param([switch]$NoWatch)

$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

if (-not (Get-Command dotnet -ErrorAction SilentlyContinue)) {
    Write-Host "dotnet not found. Install the .NET 10 SDK from https://dot.net" -ForegroundColor Red
    exit 1
}

$webProject = "GameOfLife.Web/GameOfLife.Web.csproj"

if ($NoWatch) { dotnet run --project $webProject --launch-profile http }
else { dotnet watch --project $webProject --launch-profile http }
exit $LASTEXITCODE
