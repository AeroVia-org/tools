This tool generates NACA 4-digit airfoil coordinates with the classic mean-camber and thickness equations.

## Code Meaning

For NACA $MPXX$:

- $M$ is maximum camber in percent chord.
- $P$ is the location of maximum camber in tenths of chord.
- $XX$ is maximum thickness in percent chord.

For example, NACA 2412 has 2% camber at 40% chord and 12% maximum thickness.

## Thickness Distribution

$$
y_t = 5t(0.2969\sqrt{x}-0.1260x-0.3516x^2+0.2843x^3-0.1015x^4)
$$

## Camber Line

For $x < p$:

$$
y_c = \frac{m}{p^2}(2px-x^2)
$$

For $x \ge p$:

$$
y_c = \frac{m}{(1-p)^2}(1-2p+2px-x^2)
$$

The upper and lower surfaces are offset from the camber line using the local camber-line slope.

## Limitations

- Only NACA 4-digit airfoils are supported.
- Coordinates are nondimensional with chord length equal to 1.
- Aerodynamic coefficients are not computed by this geometry generator.
