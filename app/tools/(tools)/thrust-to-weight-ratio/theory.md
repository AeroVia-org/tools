Thrust-to-weight ratio compares available thrust with vehicle weight. It is a dimensionless measure of acceleration capability and is especially important for launch vehicles, VTOL aircraft, drones, and high-performance aircraft.

## Governing Equations

Weight is

$$
W = mg
$$

Thrust-to-weight ratio is

$$
TWR = \frac{T}{W} = \frac{T}{mg}
$$

The acceleration margin in vertical flight, before drag and losses, is proportional to

$$
a \approx g(TWR - 1)
$$

## How to Read the Results

- $TWR > 1$ means thrust exceeds weight, so vertical acceleration is possible in the idealized case.
- $TWR = 1$ means thrust equals weight, so the vehicle can hover ideally but has no excess vertical acceleration.
- $TWR < 1$ means thrust alone cannot support weight; an aircraft may still fly if wings provide lift.

For rockets, TWR often increases during flight as propellant is consumed and mass decreases.

## Assumptions and Limits

- The tool treats thrust, mass, and gravity as scalar inputs.
- Aerodynamic drag, engine throttling, propellant slosh, changing gravity, and thrust-vector geometry are not included.
- Use mission-specific performance analysis for trajectory or certification decisions.

## References

- Sutton and Biblarz, _Rocket Propulsion Elements_.
- Anderson, _Introduction to Flight_.
