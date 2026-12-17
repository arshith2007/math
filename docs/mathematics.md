# Mathematics used in Matrix Lab X

## 1. Homogeneous coordinates and inverse mapping

A 2D point is represented as a column vector `p = [x, y, 1]^T`. A 3×3 matrix transforms it: `p' = M p`. Translation by `(tx, ty)` is `[[1,0,tx],[0,1,ty],[0,0,1]]`. Rotation by angle θ is `[[cosθ,-sinθ,0],[sinθ,cosθ,0],[0,0,1]]`.

Raster images are sampled on a fixed destination grid. Forward mapping can leave holes, so the renderer uses inverse mapping: for each destination pixel `p'`, calculate its source coordinate `p = M⁻¹p'`, then sample the source image. If the determinant of M is zero, the inverse does not exist and the transform is rejected.

**Worked example:** translate by `(2,1)`. `M=[[1,0,2],[0,1,1],[0,0,1]]`. Destination pixel `(7,5)` maps back through `M⁻¹=[[1,0,-2],[0,1,-1],[0,0,1]]` to source `(5,4)`.

## 2. Nearest-neighbour and bilinear interpolation

Nearest-neighbour rounds source coordinates to the closest integer pixel. Bilinear interpolation uses the four surrounding pixels. For fractional offsets `a` and `b`, the output is `P00(1-a)(1-b)+P10a(1-b)+P01(1-a)b+P11ab` independently for R, G, B and A.

**Worked example:** for grayscale corner values `P00=0`, `P10=100`, `P01=200`, `P11=255` at `a=b=0.5`, the bilinear value is `0×.25 + 100×.25 + 200×.25 + 255×.25 = 138.75`, rounded to 139.

## 3. Convolution

A kernel is a small matrix of weights slid over an image. For channel C, `O(x,y)=clamp((ΣΣ K(i,j)I(x+i,y+j))/divisor + bias)`. Blur averages neighbours; sharpen boosts the centre relative to neighbours; Sobel estimates horizontal or vertical intensity gradients.

**Worked example:** a 3×3 box blur with all nine weights equal to 1 and divisor 9, applied to nine grayscale values whose sum is 900, gives `900/9=100`.

## 4. Colour matrix

A 4×5 colour matrix maps input `[R,G,B,A,1]^T` to output `[R',G',B',A']^T`. The fifth column supplies a constant offset. For example, grayscale uses the luminance weights `0.2126R + 0.7152G + 0.0722B` for each RGB output channel.

**Worked example:** pixel `(100,150,200,255)` has approximate luminance `21.26+107.28+14.44=143`. The grayscale output is `(143,143,143,255)`.

## 5. Histogram equalization and Otsu threshold

A histogram counts pixel intensities. Equalization maps an intensity through the cumulative distribution function to spread occupied values over the available range. Otsu's method selects the threshold that maximizes between-class variance of the two resulting intensity groups.
