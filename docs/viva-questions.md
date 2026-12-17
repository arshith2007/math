# Viva preparation — 10 questions and answers

1. **What is image processing?** Applying mathematical operations to image pixels to enhance, transform or analyse visual information.
2. **Why use homogeneous coordinates?** They represent translation, rotation, scaling and projective transforms uniformly as matrix multiplication.
3. **Why use inverse mapping?** Every destination pixel asks where it came from, avoiding unfilled gaps common with forward mapping.
4. **What happens when a matrix is singular?** Its determinant is zero, so it has no inverse and cannot be used for inverse-mapped geometry.
5. **Nearest-neighbour vs bilinear interpolation?** Nearest selects one source pixel; bilinear blends four neighbours and usually looks smoother.
6. **What is a convolution kernel?** A small weight matrix applied to a pixel neighbourhood to perform effects such as blur, sharpening or edge detection.
7. **What does the Sobel operator detect?** Approximate intensity gradients, which highlight horizontal or vertical edge changes.
8. **How does a colour matrix work?** It multiplies an RGBA input vector plus a constant by a 4×5 matrix to produce output RGBA values.
9. **Why use a Web Worker?** It moves expensive pixel loops off the UI thread, reducing interface freezes.
10. **Why IndexedDB?** It is asynchronous browser storage suited to structured records and larger local project data without a backend server.
