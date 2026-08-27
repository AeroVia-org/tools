Characteristic energy, $C_3$, is the Earth-departure injection energy used in interplanetary mission design. NASA/JPL mission-design references describe $C_3$ as the square of the launch hyperbolic excess speed: the speed the spacecraft would still have on its departure hyperbola if it coasted infinitely far from Earth.

$$
C_3 = v_\infty^2
$$

The local circular speed in a parking orbit of radius $r_p$ is

$$
v_c = \sqrt{\frac{\mu}{r_p}}
$$

The local parabolic escape speed is

$$
v_{esc} = \sqrt{\frac{2\mu}{r_p}}
$$

For a specified $C_3$, the required perigee speed on the departure hyperbola follows directly from the vis-viva energy equation:

$$
v_p = \sqrt{C_3 + \frac{2\mu}{r_p}}
$$

The impulsive injection burn from the circular parking orbit is therefore

$$
\Delta v = v_p - v_c
$$

This tool reports the total departure burn and also separates it into two useful design pieces: the burn needed to reach local parabolic escape speed, and the smaller additional increment that creates the requested $C_3$. The decomposition is a teaching aid for the two-body, impulsive-burn model; real launch-vehicle performance includes finite burns, gravity losses, steering losses, inclination constraints, and reserve policy.

Sources: Bate, Mueller, and White, _Fundamentals of Astrodynamics_; JPL/NASA [_Europa and Titan: Strategies for the Exploration of the Outer Solar System_](https://solarsystem.nasa.gov/system/downloadable_items/2609_eisss2.pdf), Appendix A.
