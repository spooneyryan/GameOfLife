# Build Game of Life.
#
#   .\build.ps1               restore and build Release
#   .\build.ps1 -Debug        restore and build Debug
#   .\build.ps1 -Publish      also publish the static site to .\out
#   .\build.ps1 -NoRestore    skip the restore
param(
    [switch]$Debug,
    [switch]$Publish,
    [switch]$NoRestore
)

# Not "Stop": Windows PowerShell treats dotnet's stderr progress as errors.
# Exit codes are checked explicitly instead.
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

function Step($message) { Write-Host "==> $message" -ForegroundColor Cyan }

if (-not (Get-Command dotnet -ErrorAction SilentlyContinue)) {
    Write-Host "dotnet not found. Install the .NET 10 SDK from https://dot.net" -ForegroundColor Red
    exit 1
}

$configuration = if ($Debug) { "Debug" } else { "Release" }
$solution = "GameOfLife.slnx"
$webProject = "GameOfLife.Web/GameOfLife.Web.csproj"

if (-not $NoRestore) {
    Step "restore"
    dotnet restore $solution
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Step "build $configuration"
dotnet build $solution -c $configuration --no-restore
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if ($Publish) {
    Step "publish $configuration"
    if (Test-Path out) { Remove-Item out -Recurse -Force }
    dotnet publish $webProject -c $configuration -o out --no-build
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Host "Published to .\out (the site is .\out\wwwroot)" -ForegroundColor Green
}

Write-Host "Done." -ForegroundColor Green
