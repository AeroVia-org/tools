A co-orbital phasing maneuver changes where a spacecraft is along a circular orbit without permanently changing the
orbit. The chaser performs one tangent burn into a temporary phasing orbit, completes one revolution of that temporary
orbit, and performs an equal opposite tangent burn to return to the original circular orbit.

For the circular reference orbit,

$$
T_c = 2\pi\sqrt{\frac{r_c^3}{\mu}}
$$

This tool uses a one-revolution timing convention:

$$
T_p = T_c\left(1 + \frac{\Delta\theta}{360^\circ}\right)
$$

where $\Delta\theta$ is the desired phase change. A positive value makes the phasing period longer than the circular
period, so the chaser enters a higher, slower loop and the target gains angle. A negative value makes the phasing period
shorter, so the chaser enters a lower, faster loop and gains angle on the target.

Kepler's third law gives the temporary orbit size:

$$
a_p = \left[\mu\left(\frac{T_p}{2\pi}\right)^2\right]^{1/3}
$$

At the shared tangent radius $r_c$, vis-viva gives the speed on the phasing orbit:

$$
v_p = \sqrt{\mu\left(\frac{2}{r_c} - \frac{1}{a_p}\right)}, \qquad
v_c = \sqrt{\frac{\mu}{r_c}}
$$

The first and second tangent burns have the same magnitude in this symmetric model:

$$
\Delta v_{\mathrm{total}} = 2|v_p - v_c|
$$

This estimate assumes two impulsive tangential burns, a point-mass central body, coplanar motion, one complete phasing
orbit, and a circular starting orbit. It does not model finite burn duration, targeting dispersions, relative navigation,
keep-out zones, J2 perturbations, atmospheric drag, station safety rules, or multi-revolution optimization. Treat it as a
first sizing check for rendezvous timing, not a flight-ready rendezvous plan.

Sources: Curtis, _Orbital Mechanics for Engineering Students_; Vallado, _Fundamentals of Astrodynamics and
Applications_; FAA, _Maneuvering in Space_, section 4.1.5 co-orbital rendezvous.
