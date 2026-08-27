Boundary-layer thickness estimates how far viscous effects extend away from a wall. For a smooth flat plate with zero
pressure gradient, the local Reynolds number at distance $x$ from the leading edge is:

$$
Re_x = \frac{\rho U_\infty x}{\mu}
$$

where $\rho$ is density, $U_\infty$ is freestream speed, and $\mu$ is dynamic viscosity. Higher velocity, density, or
station distance increases $Re_x$; higher viscosity lowers it.

For a laminar Blasius flat-plate boundary layer, a common engineering thickness estimate is:

$$
\delta_{\mathrm{lam}} \approx \frac{5x}{\sqrt{Re_x}}
$$

For a turbulent flat plate using a power-law estimate over a smooth wall:

$$
\delta_{\mathrm{turb}} \approx \frac{0.37x}{Re_x^{1/5}}
$$

Turbulent boundary layers are usually thicker than laminar boundary layers at the same station because mixing transfers
momentum farther from the wall. They also usually carry higher skin friction. The tool reports standard average
flat-plate coefficients:

$$
\bar{C}_{f,\mathrm{lam}} \approx \frac{1.328}{\sqrt{Re_x}}, \quad
\bar{C}_{f,\mathrm{turb}} \approx \frac{0.074}{Re_x^{1/5}}
$$

These correlations are preliminary estimates for an incompressible, smooth, zero-pressure-gradient plate. They do not
choose a transition location; instead they show the laminar and turbulent limiting estimates at the selected station.
Real aircraft surfaces can differ because of roughness, pressure gradients, compressibility, heat transfer, sweep,
transition trips, contamination, and separated flow.

Sources: White, _Viscous Fluid Flow_; Schlichting, _Boundary-Layer Theory_.
