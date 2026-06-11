# U2C UI Prototype

Interactive web prototype for the Unreal To Gaussian Splat editor utility widget redesign.

## Live Prototype

This repository is set up for GitHub Pages from the `docs/` folder.

## Folder Structure

- `src/` - editable prototype source files.
- `docs/` - publish-ready static build used by GitHub Pages.
- `tools/` - local helper scripts for previewing the UI on Windows.

## Local Preview

Open `tools/Start UI Prototype.bat`, or run:

```powershell
cd src
python -m http.server 8787 --bind 0.0.0.0
```

Then visit `http://127.0.0.1:8787`.

## Build

This prototype is plain HTML/CSS/JavaScript. No package install is required.

For now, the build step is simply copying `src/index.html`, `src/styles.css`, and `src/app.js` into `docs/`.
