The Mach number is a nondimensional speed ratio: it compares true airspeed with the local speed of sound at the aircraft's altitude. That local reference speed changes with atmospheric temperature, so the same true airspeed can correspond to different Mach numbers at sea level and high altitude.

## Governing Equations

Mach number is defined as

$$
M = \frac{V}{a}
$$

where $M$ is Mach number, $V$ is true airspeed in m/s, and $a$ is the local speed of sound in m/s.

For ideal dry air, the speed of sound is estimated from local static temperature:

$$
a = \sqrt{\gamma R T}
$$

where $\gamma = 1.4$ for air, $R = 287.053\ \mathrm{J/(kg\,K)}$, and $T$ is static temperature in kelvin. Altitude is geometric and is converted to geopotential height for the lower reference layers. From 80 to 86 km, the 1976 mean-molar-mass correction is applied to both kinetic temperature and the specific gas constant. This calculator remains bounded at 86 km; its ideal diatomic $\gamma=1.4$ approximation is not extended to the variable-composition, rarefied upper atmosphere.

When solving the other direction, the same definition is rearranged:

$$
V = M a
$$

For supersonic flow, the Mach angle shown in the visualization is

$$
\mu = \sin^{-1}\left(\frac{1}{M}\right)
$$

This angle is only defined for $M \ge 1$ because subsonic pressure disturbances can propagate ahead of the aircraft instead of forming a trailing Mach cone.

## Flight Regimes

- **Subsonic:** $M < 0.8$
- **Transonic:** $0.8 \le M < 1.0$
- **Supersonic:** $1.0 \le M < 3.0$
- **High supersonic:** $3.0 \le M < 5.0$
- **Hypersonic:** $5.0 \le M < 10.0$
- **High hypersonic:** $M \ge 10.0$

These boundaries are practical labels, not sharp physics switches. The transonic range is especially important because mixed subsonic and locally supersonic regions can appear around the aircraft.

## Assumptions and Limits

The tool uses ISA temperature to estimate the local speed of sound. Real weather, nonstandard temperature, humidity, and local flow acceleration around the aircraft can shift the actual value.

The reported airspeed is true airspeed, not indicated or calibrated airspeed. Instrument readings need separate compressibility, position, and density corrections before they can be compared directly.
