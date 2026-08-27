This tool uses the ideal Breguet equations for steady cruise or loiter. They are useful for conceptual aircraft design because they show how propulsion efficiency, aerodynamic efficiency, and fuel fraction combine.

## Governing Equations

For cruise at constant speed:

$$
R = \frac{V}{c}\left(\frac{L}{D}\right)\ln\left(\frac{W_i}{W_f}\right)
$$

where:

- $R$ is range
- $V$ is cruise speed
- $c$ is specific fuel consumption in $1/\mathrm{hr}$
- $L/D$ is lift-to-drag ratio
- $W_i/W_f$ is the initial-to-final weight ratio

The calculator converts cruise speed from m/s to km/hr before computing range in kilometers.

For loiter endurance:

$$
E = \frac{1}{c}\left(\frac{L}{D}\right)\ln\left(\frac{W_i}{W_f}\right)
$$

Endurance uses the same logarithmic weight ratio as range, but it does not include cruise speed. Increasing L/D or reducing fuel consumption improves both range and endurance.

## Fuel Fraction

The burned fuel fraction is:

$$
f = \frac{W_i - W_f}{W_i}
$$

The final weight fraction is therefore:

$$
\frac{W_f}{W_i} = 1 - f
$$

Because the Breguet equations use $\ln(W_i/W_f)$, extra fuel gives diminishing returns as the aircraft becomes more fuel-heavy.

## Inverse Fuel Fraction

For a target range:

$$
\frac{W_i}{W_f} = \exp\left(\frac{R}{(V/c)(L/D)}\right)
$$

For a target endurance:

$$
\frac{W_i}{W_f} = \exp\left(\frac{E}{(1/c)(L/D)}\right)
$$

The required fuel fraction follows from:

$$
f = 1 - \frac{W_f}{W_i}
$$

## Assumptions

- Constant cruise speed
- Constant lift-to-drag ratio
- Constant specific fuel consumption
- Steady level flight or steady loiter
- No explicit climb, descent, taxi, alternate, or regulatory reserve segments
- Weight units are consistent; only the ratio matters

## Limitations

This is a first-order conceptual model. Real mission planning must include climb fuel, descent, wind, altitude scheduling, step climbs, reserve policy, engine lapse, payload constraints, dispatch rules, and operational margins.

## References

- Raymer, D. P. (2018). _Aircraft Design: A Conceptual Approach_.
- Anderson, J. D. (2017). _Introduction to Flight_.
- Roskam, J. (1985). _Airplane Design_.
