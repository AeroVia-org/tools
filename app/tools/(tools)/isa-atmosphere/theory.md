The International Standard Atmosphere (ISA) is an idealized reference atmosphere for dry air. This calculator returns standard temperature, pressure, density, and the active atmospheric layer from altitude, pressure, or temperature.

The implementation uses sea-level standard values:

- $T_0 = 288.15\ \text{K}$
- $p_0 = 101325\ \text{Pa}$
- $\rho_0 = 1.225\ \text{kg/m}^3$
- $R = 287.05\ \text{J/(kg K)}$
- $g_0 = 9.80665\ \text{m/s}^2$

## Governing Equations

Each ISA layer starts at base altitude $h_b$ with base temperature $T_b$, base pressure $p_b$, and lapse rate $L$. In this tool, positive $L$ means temperature decreases with altitude:

$$
T = T_b - L(h - h_b)
$$

For a layer with a non-zero lapse rate, pressure is calculated with the standard gradient-layer relation:

$$
p = p_b\left(\frac{T}{T_b}\right)^{\frac{g_0}{R L}}
$$

For an isothermal layer, where $L = 0$ and temperature is constant, pressure is calculated with the exponential relation:

$$
p = p_b \exp\left(-\frac{g_0(h - h_b)}{R T_b}\right)
$$

Density then follows from the ideal gas law:

$$
\rho = \frac{p}{R T}
$$

Here $h$ is altitude, $T$ is temperature, $p$ is pressure, $\rho$ is density, $R$ is the specific gas constant for dry air, and $g_0$ is standard gravity.

## ISA Layers

The layer constants define which values of $h_b$, $T_b$, $p_b$, and $L$ are used in the equations.

- **Troposphere (0-11 km):** $L = 6.5\ \text{K/km}$, so temperature decreases from 15°C at sea level to -56.5°C at the tropopause.
- **Tropopause (11-20 km):** $L = 0$, so temperature stays at -56.5°C and pressure decays exponentially.
- **Stratosphere I (20-32 km):** $L = -1.0\ \text{K/km}$, so temperature increases with altitude.
- **Stratosphere II (32-47 km):** $L = -2.8\ \text{K/km}$, continuing the warming trend up to about -2.5°C.
- **Stratopause (47-51 km):** $L = 0$, another isothermal layer near -2.5°C.
- **Mesosphere I (51-71 km):** $L = 2.8\ \text{K/km}$, so temperature decreases with altitude.
- **Mesosphere II (71-84.85 km):** $L = 2.0\ \text{K/km}$, continuing the cooling trend toward the mesopause.

## Inverse Inputs

When pressure is the input, the calculator finds the layer whose base pressure bounds the value, then solves the same pressure relation backward for altitude. When temperature is the input, only non-isothermal layers can be used because an isothermal layer has many possible altitudes with the same temperature.

Temperature input is intended for the troposphere in this tool. Above the troposphere, the same temperature can occur in multiple ISA layers, so temperature alone is not enough to identify a unique altitude.

## Assumptions and Limits

- The model assumes dry air with constant composition.
- Gravity is treated as constant standard gravity $g_0$ in the implemented equations.
- Results are valid from 0 to 86,000 m.
- Real weather, humidity, winds, local temperature deviations, and non-standard pressure systems are not included.

## References

- ICAO, _Manual of the ICAO Standard Atmosphere_.
- U.S. Standard Atmosphere, 1976.
