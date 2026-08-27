The Sutton-Graves stagnation-point convective heating correlation is:

$$
\dot{q}_s = k\sqrt{\frac{\rho}{R_n}}V^3
$$

where $k$ is an atmosphere-dependent constant, $\rho$ is freestream density, $R_n$ is nose radius, and $V$ is velocity. This implementation uses the Earth-air SI constant $k = 1.7415\times10^{-4}$, producing $\mathrm{W/m^2}$, and also reports $\mathrm{W/cm^2}$.

The result is a screening estimate for blunt-body peak convective heating, not a substitute for trajectory-coupled aerothermal analysis.

Sources: NASA TFAWS Aerothermodynamics Course; Sutton and Graves, NASA TR R-376.
