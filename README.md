# Game of Life

Conway's Game of Life as a standalone Blazor WebAssembly app. Click cells to
toggle them, then play, pause or step the simulation, with the generation and
population counted as it runs. Board size, cell size, speed, random fill and
colours live in a collapsible settings window, each number as a slider with a
box to type into; press **S** to collapse or expand it.

Extracted from the RqSandbox solution, where it was the `GameOfLifeGame`
component in `RqSandbox.Games`.

| | |
| --- | --- |
| Tech | .NET 10, standalone Blazor WebAssembly |
| Live | <https://spooneyryan.github.io/GameOfLife/> |
| Runs at | <http://localhost:5062> |
| Deploys | [`.github/workflows/pages.yml`](.github/workflows/pages.yml) — GitHub Pages, on every push to `main` |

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

## Deploying

Every push to `main` publishes the app and deploys `out/wwwroot` to GitHub
Pages. Three things are adjusted on the way, all in the workflow rather than
in the source, so local runs are untouched:

- the `<base href>` becomes `/GameOfLife/`, since a project site is not served
  from the domain root
- an empty `.nojekyll` is added, or Pages' Jekyll step would drop
  `_framework/`, which holds the whole runtime
- `index.html` is copied to `404.html`, so an unknown path loads the app

## Layout

```
GameOfLife.slnx
GameOfLife.Web/
  Components/GameOfLifeGame.razor   the toolbar, settings window and Blazor side
  Components/RangeField.razor       a slider and number box bound to one value
  Pages/Home.razor                  mounts the game at /
  wwwroot/js/gameOfLife.js          the simulation and canvas drawing
  wwwroot/css/app.css               the whole theme
```

The simulation runs entirely in JavaScript on a `<canvas>`; the Razor
component only passes settings and button presses across. In RqSandbox that
script was a C# string run through `eval` on first render; here it is a plain
file loaded by `index.html`.
