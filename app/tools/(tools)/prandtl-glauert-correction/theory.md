The Prandtl-Glauert correction is a linearized subsonic compressibility rule. It starts from an incompressible potential-flow coefficient and applies the compressibility factor

$$
\beta = \sqrt{1 - M_\infty^2}
$$

where $M_\infty$ is the freestream Mach number. In the small-disturbance derivation, the compressible-flow equation can be transformed toward the incompressible form by stretching the coordinate normal to the freestream. The same transformation leads to the familiar pressure-coefficient scaling:

$$
C_p = \frac{C_{p0}}{\beta}
$$

For a thin lifting surface in the same linear range, sectional or wing lift coefficients are often scaled the same way:

$$
C_L = \frac{C_{L0}}{\beta}
$$

The correction grows slowly at low Mach number and then rapidly as $M_\infty$ approaches 1 because $\beta$ approaches zero. That trend is physically useful as a warning: it says compressibility effects are becoming important, not that the linear formula remains valid all the way to sonic flow.

Use this tool for attached, subcritical, subsonic flow where small-disturbance assumptions are reasonable. It is not a transonic shock model and should not be used for separated flow, strongly nonlinear pressure fields, high-thickness sections near drag divergence, or supersonic flow. For aircraft design work, it is best treated as an early correction below the transonic regime, then replaced by wind-tunnel data, higher-order compressibility corrections, CFD, or handbook data as shocks and drag divergence become relevant.

Sign convention follows the input coefficients. A negative suction-side pressure coefficient becomes more negative after the $1/\beta$ scaling, while a positive coefficient becomes more positive.

Sources: Anderson, _Modern Compressible Flow_; Abbott and von Doenhoff, _Theory of Wing Sections_; NACA Report 1135, _Equations, Tables, and Charts for Compressible Flow_.
