This tool evaluates a simple parabolic drag polar for steady, level flight. It is useful for learning how wing loading,
aspect ratio, Oswald efficiency, zero-lift drag, and air density shape the familiar drag and power-required curves.

## Drag Polar

The parabolic drag polar is

$$
C_D = C_{D0} + K C_L^2
$$

where $C_{D0}$ is the zero-lift drag coefficient and $K$ is the induced-drag factor:

$$
K = \frac{1}{\pi ARe}
$$

Here $AR$ is aspect ratio and $e$ is Oswald efficiency factor.

## Maximum Lift-To-Drag Ratio

For the parabolic polar, maximum lift-to-drag ratio occurs when parasite and induced drag contributions are balanced:

$$
C_{L,\mathrm{opt}} = \sqrt{\frac{C_{D0}}{K}}
$$

$$
\left(\frac{L}{D}\right)_{max} = \frac{1}{2\sqrt{C_{D0}K}}
$$

The speed for minimum drag in steady level flight follows from $L = W$:

$$
V_{MD} = \sqrt{\frac{2W}{\rho S C_{L,\mathrm{opt}}}}
$$

## Power Required

At a selected airspeed, the lift coefficient is

$$
C_L = \frac{2W}{\rho V^2 S}
$$

Drag and power required are then

$$
D = \frac{1}{2}\rho V^2 S C_D
$$

$$
P_R = DV
$$

For a propeller aircraft, the minimum-power speed in this simplified model is lower than the minimum-drag speed:

$$
V_{MP} = \frac{V_{MD}}{3^{1/4}}
$$

## Assumptions and Limits

- Steady, level, unaccelerated flight is assumed for the speed-point calculations.
- The drag polar is parabolic and does not include compressibility, Reynolds number variation, flap/gear increments, or
  high-lift nonlinearities.
- Air density is an input so the user can pair this tool with ISA results.
- The generated curve is an educational sweep, not a certified aircraft performance chart.

## Units

- Weight and drag: newtons
- Wing area: square meters
- Density: kilograms per cubic meter
- Speeds: meters per second
- Power required: watts or kilowatts
