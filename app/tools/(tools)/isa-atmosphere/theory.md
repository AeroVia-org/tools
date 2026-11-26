Calculate temperature, pressure and density from altitude, or find altitude from pressure or temperature. The default ISA profile covers 0–86 km; the U.S. Standard Atmosphere 1976 option extends it to 1000 km.

## Altitude and atmospheric layers

Enter altitude above sea level in your chosen units. Calculations use **geometric altitude** $z$ in meters. The lower atmosphere's layer boundaries use **geopotential altitude** $H$, which accounts for decreasing gravity:

$$
H=\frac{r_0 z}{r_0+z},\qquad r_0=6356766\ \mathrm{m}.
$$

For example, the 11 km geopotential boundary lies at about 11.019 km geometric altitude. The calculator reports both heights.

Within each layer, molecular-scale temperature $T_M$ follows a constant lapse rate $L$:

$$
T_M=T_{M,b}-L(H-H_b).
$$

Here $b$ marks the layer's base, temperatures are in kelvin, and $L$ is in K/m. Positive $L$ means temperature decreases with height. Pressure $p$ in pascals follows

$$
p=p_b\left(\frac{T_M}{T_{M,b}}\right)^{g_0/(R L)}\quad(L\ne0),
\qquad
p=p_b\exp\left[-\frac{g_0(H-H_b)}{R T_{M,b}}\right]\quad(L=0).
$$

The reference uses $g_0=9.80665\ \mathrm{m/s^2}$ and $R\approx287.0531\ \mathrm{J/(kg\,K)}$. Layer bases are calculated successively from sea level: $T_0=288.15\ \mathrm{K}$ and $p_0=101325\ \mathrm{Pa}$. Density is $\rho=p/(R T_M)$ in kg/m³.

Below 80 km, the displayed temperature equals $T_M$. Between 80 and 86 km, a small molar-mass correction gives kinetic temperature $T=T_M M/M_0$, where $M_0=28.9644\ \mathrm{kg/kmol}$.

## Choosing a model and interpreting results

- **ISA, 0–86 km:** the default for lower-atmosphere calculations. Mach and aircraft-sizing tools use this range too.
- **U.S. Standard Atmosphere 1976, 0–1000 km:** adds the upper reference atmosphere, where composition changes with altitude. Temperature follows the published formulas; pressure and density come from a precomputed integration of the species equations.
- **Pressure input:** finds altitude using the same profile. Inputs outside its range are rejected; 0.1 Pa, for example, requires the extended model.
- **Temperature input:** can match several altitudes or a constant-temperature interval. All matches are listed, and the other properties use the lowest matching altitude.

Both models describe a fixed reference atmosphere. Weather, humidity, location and solar activity can change actual conditions. The upper profile is not an estimate of current spacecraft drag. Sound speed and viscosity are unavailable in this calculator.

## References

- NASA/NOAA/USAF, [U.S. Standard Atmosphere, 1976](https://ntrs.nasa.gov/api/citations/19770009539/downloads/19770009539.pdf), printed pp.8–15: altitude conversion and atmospheric equations; Part 4: reference tables.
- NASA, [The 1976 Standard Atmosphere Above 86-km Altitude, SP-398](https://ntrs.nasa.gov/api/citations/19770003812/downloads/19770003812.pdf): upper-model construction and assumptions.
