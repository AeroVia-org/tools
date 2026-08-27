A two-dimensional airfoil section does not have tip vortices, so its lift-curve slope $a_0$ is usually steeper than the
slope of a real finite wing. A finite wing sheds trailing vorticity at the tips, the trailing vortex system induces
downwash, and downwash tilts the local relative wind downward. The wing therefore sees a smaller effective angle of
attack than the geometric angle of attack.

Prandtl lifting-line theory captures that effect with a correction based on aspect ratio $AR$ and span efficiency $e$:

$$
a = \frac{a_0}{1 + \frac{a_0}{\pi e AR}}
$$

The denominator term

$$
\frac{a_0}{\pi e AR}
$$

is reported as the downwash factor. Larger aspect ratio and better span efficiency reduce this penalty, so the finite
wing behaves more like the underlying airfoil. Low-aspect-ratio wings and wings with non-elliptic loading have stronger
induced effects, so their lift curve is flatter.

For a thin airfoil in incompressible attached flow, $a_0$ is often close to $2\pi$ per radian. With a clean elliptic
loading assumption, a common comparison form is:

$$
a_{\mathrm{elliptic}} = \frac{2\pi AR}{AR + 2}
$$

This tool reports both the span-efficiency-corrected result and that ideal elliptic reference. The value in per degree is
only a unit conversion:

$$
a_{\deg} = a_{\mathrm{rad}}\frac{\pi}{180}
$$

Use the estimate for preliminary attached-flow stability, trim, and performance calculations. It is not a stall model
and should not be used where sweep, compressibility, separation, nonlinear high-angle behavior, flaps, strong
interference, or very low Reynolds number dominate the lift curve.

Sources: Anderson, _Fundamentals of Aerodynamics_; Etkin and Reid, _Dynamics of Flight_.
