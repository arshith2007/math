# Matrix Lab X — Pixel Intelligence Studio

A local-first, responsive image-processing laboratory built with HTML5, CSS3 and vanilla JavaScript. Pixel loops run in a Web Worker. Projects and operation history are stored in IndexedDB; image data is not uploaded to a server.

## Run

1. Extract the ZIP.
2. Open a terminal in the extracted `matrix_lab_x` folder.
3. Start a local static server (recommended):
   - Python: `py -m http.server 8000`
   - Node (if installed): `npx http-server -p 8000`
4. Visit `http://localhost:8000`.
5. Import a PNG, JPEG or WebP image (maximum 25 MB and 24 megapixels).

A local server is recommended because browsers restrict Web Workers, IndexedDB and service workers when pages are opened directly as `file://`. No package installation or build step is required.

## Modules

- **Geometry:** editable 3×3 homogeneous matrix, translation, rotation, scale, shear, flips, transform chain, nearest-neighbour and bilinear resampling, inverse-mapping step calculation.
- **Filters:** editable 3×3/5×5 convolution kernels, blur, Gaussian, sharpen, Sobel, Laplacian and emboss.
- **Colour:** grayscale, sepia, invert, threshold, brightness/contrast and a 4×5 RGBA matrix.
- **Vision:** Otsu threshold, binary threshold, Sobel/Laplacian edge responses, emboss and histogram equalization.
- **Inspection:** pointer coordinates, before/after RGB samples, five pinned pixels and channel histogram.
- **Productivity:** undo/redo, zoom, pan, pixel-grid view, batch export, project JSON, IndexedDB project library, dark/light theme and keyboard shortcuts.
- **PWA:** service worker caches the app shell when served over localhost or HTTPS.

## Database

IndexedDB database: `matrix-lab-x`. Object stores:

- `projects`: image pixel arrays, dimensions, metadata and settings.
- `presets`: reserved store for named reusable configurations.
- `history`: operation labels and timestamps.

Data remains in the browser profile. Clearing browser site data can erase it. Use **Export JSON** to keep a portable project copy.

## Keyboard shortcuts

- `Ctrl/Cmd + Z`: undo
- `Ctrl/Cmd + Y`: redo
- `Ctrl/Cmd + S`: save project

## Limits and implementation notes

- 24 megapixel / 25 MB import limits help avoid exhausting browser memory.
- Transform output uses the original canvas dimensions; coordinates outside the source are transparent/black according to sampling.
- The current layer panel provides layer visibility, duplication and a simple merge operation. It is a starter layer stack, not a full Photoshop-style non-destructive compositing graph.
- WebGL availability is detected and displayed. The reliable processing path is the Web Worker CPU engine; this version does not claim that all filters are GPU accelerated.
- Canny segmentation, LAB conversion, full perspective corner handles, advanced blend modes and true per-layer masks are documented extension opportunities, not implemented features.

## Folder guide

`index.html` UI · `css/` styling · `js/core/` math · `js/workers/` pixel worker · `js/modules/` utilities · `db/` IndexedDB · `docs/` report and viva material.
