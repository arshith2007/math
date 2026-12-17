# Test cases and expected results

Use a small 3×3 test image with known RGB values where practical.

| ID | Test | Expected result |
|---|---|---|
| T01 | Import a valid 100×80 PNG | Canvas reports 100×80; image displays; histogram is populated. |
| T02 | Apply translation matrix `(tx=2, ty=1)` | A destination point `(7,5)` samples source `(5,4)`; no forward-mapping holes. |
| T03 | Set matrix determinant to zero (e.g. all-zero matrix) | Operation is rejected with a clear singular-matrix message; current image remains unchanged. |
| T04 | Apply 3×3 box blur to a 3×3 grayscale patch summing to 900 | Centre result is 100 when divisor is 9 and bias is 0. |
| T05 | Apply grayscale to RGB `(100,150,200)` | Output RGB is approximately `(143,143,143)` with alpha preserved. |

## Additional manual checks

- Try a text file renamed as `.png`: decoder should fail cleanly.
- Try an image over the configured byte/pixel limits: import should be refused.
- Save a project, refresh the page, and reopen it from the Project Library.
- Export a project JSON and import it in another browser profile.
- Confirm `Ctrl/Cmd+Z` and `Ctrl/Cmd+Y` restore image states.
- Open DevTools Console and verify there are no uncaught errors during normal operation.
