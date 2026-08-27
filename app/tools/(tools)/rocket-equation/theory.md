The Tsiolkovsky rocket equation estimates the ideal velocity change a rocket can produce from its propellant mass and exhaust velocity.

## Governing Equation

$$
\Delta v = v_e \ln\left(\frac{m_0}{m_f}\right)
$$

Where:

- $\Delta v$ is the ideal velocity change.
- $v_e$ is effective exhaust velocity.
- $m_0$ is initial mass before the burn.
- $m_f$ is final mass after the burn.
- $\ln$ is the natural logarithm.

Specific impulse and exhaust velocity are related by standard gravity:

$$
v_e = I_{sp} g_0
$$

with $g_0 = 9.80665\ \mathrm{m/s^2}$.

## Rearranged Forms

Required initial mass for a target delta-v:

$$
m_0 = m_f \exp\left(\frac{\Delta v}{v_e}\right)
$$

Required specific impulse for a target delta-v and mass ratio:

$$
I_{sp} = \frac{\Delta v}{g_0 \ln\left(m_0/m_f\right)}
$$

## Assumptions

- The burn is ideal and impulsive.
- Gravity losses, drag losses, steering losses, finite-burn effects, and engine throttling are not included.
- Final mass must be lower than initial mass for a propulsive burn with positive delta-v.
- The same equation can be applied stage by stage for staged vehicles.

## Interpretation

The logarithm makes mass ratio increasingly expensive. Doubling available delta-v usually requires much more than doubling propellant unless exhaust velocity also improves. This is why staging and high-specific-impulse propulsion are central to launch vehicle and spacecraft design.

## References

- Sutton, G. P. and Biblarz, O., _Rocket Propulsion Elements_.
- Wertz, J. R., Everett, D. F., and Puschell, J. J., _Space Mission Engineering_.
