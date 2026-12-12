# Game of Life

Conway's Game of Life as a standalone Blazor WebAssembly app. Click cells to
toggle them, then play, pause or step the simulation. Grid size, cell size,
speed and colours are all adjustable; press **S** to hide or show the settings.

Extracted from the RqSandbox solution, where it was the `GameOfLifeGame`
component in `RqSandbox.Games`.

| | |
| --- | --- |
| Tech | .NET 10, standalone Blazor WebAssembly |
| Runs at | <http://localhost:5062> |

## Prerequisites

- **.NET 10 SDK** — `dotnet --version` should report `10.*`

## Build and run

```powershell
.\build.ps1
```

```powershell
.\run.ps1
```

`build.ps1` restores and builds (`-Debug`, `-NoRestore`, and `-Publish` to
produce a static site in `.\out\wwwroot`). `run.ps1` starts `dotnet watch`.

By hand:

```powershell
dotnet run --project GameOfLife.Web
```

The published output is plain static files, so it can be served from anything
that serves files (Azure Static Web Apps, GitHub Pages, a CDN).

## Layout

```
GameOfLife.slnx
GameOfLife.Web/
  Components/GameOfLifeGame.razor   the controls and the Blazor side
  Pages/Home.razor                  mounts the game at /
  wwwroot/js/gameOfLife.js          the simulation and canvas drawing
```

The simulation runs entirely in JavaScript on a `<canvas>`; the Razor
component only passes settings and button presses across. In RqSandbox that
script was a C# string run through `eval` on first render; here it is a plain
file loaded by `index.html`.
