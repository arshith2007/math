# Architecture overview

The browser UI is the presentation layer. `js/core/matrix.js` contains deterministic matrix operations. `js/workers/image-worker.js` receives transferable pixel buffers and runs geometry, convolution, colour, threshold and histogram operations away from the UI thread. `js/workers/worker-client.js` correlates asynchronous replies with promises. `js/modules/pixel-tools.js` provides reusable presets and histogram calculations. `db/indexeddb.js` provides a small IndexedDB wrapper. The service worker caches the static application shell for offline reopening after the first successful visit.

The pipeline is: decode image → draw to offscreen canvas → obtain ImageData → transfer a copy to Worker → receive output pixel buffer → write ImageData to display canvas → update histogram and inspector. A snapshot is retained for undo before each successful processing operation.
