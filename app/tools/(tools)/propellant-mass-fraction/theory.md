Propellant mass fraction describes how much of a vehicle's initial mass is propellant. It is a simple but useful sizing metric for launch vehicles, stages, and spacecraft propulsion modules.

## Governing Equations

With propellant mass $m_p$ and dry or structural mass $m_s$, initial mass is

$$
m_0 = m_s + m_p
$$

The propellant mass fraction is

$$
PMF = \frac{m_p}{m_0}
$$

The dry mass fraction is the complement:

$$
\frac{m_s}{m_0} = 1 - PMF
$$

## How to Read the Results

A higher propellant mass fraction usually increases ideal velocity capability through the rocket equation, but it leaves less mass for tanks, engines, payload, structure, thermal protection, and margins.

## Assumptions and Limits

- The calculation is a mass bookkeeping metric, not a full vehicle performance model.
- It does not distinguish inert mass from payload unless the user includes those items in dry mass.
- Structural efficiency, staging, gravity losses, drag losses, and trajectory constraints are not modeled.

## References

- Sutton and Biblarz, _Rocket Propulsion Elements_.
- Humble, Henry, and Larson, _Space Propulsion Analysis and Design_.
