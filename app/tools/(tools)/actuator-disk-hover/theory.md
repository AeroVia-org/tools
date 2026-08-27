The actuator-disk hover model is the classical one-dimensional momentum-theory estimate for an ideal rotor in hover. The rotor is replaced by a uniformly loaded disk of area $A$ that creates a pressure jump and accelerates air downward through a streamtube.

For hover in still air, the ideal induced velocity at the disk is

$$
v_i = \sqrt{\frac{T}{2\rho A}}
$$

where $T$ is thrust and $\rho$ is air density. The ideal induced power is

$$
P_i = T v_i
$$

Combining the two equations shows the disk-loading penalty:

$$
P_i = \frac{T^{3/2}}{\sqrt{2\rho A}}
$$

For the same thrust, a larger rotor disk lowers $T/A$, reduces induced velocity, and reduces ideal power. This is why low-disk-loading rotors can hover efficiently, while compact rotors need higher induced velocity and more power.

The ideal actuator disk ignores profile drag, nonuniform inflow, tip losses, wake swirl, finite blade count, motor losses, and airframe download. The figure of merit is a practical hover-efficiency factor:

$$
FM = \frac{P_i}{P_{\mathrm{actual}}}
$$

so this tool estimates shaft power as

$$
P_{\mathrm{actual}} = \frac{P_i}{FM}
$$

Use the result as an early hover sizing estimate. It is most appropriate for out-of-ground-effect hover with a clean, isolated rotor. Ground effect, rotor-rotor interference, ducts, coaxial rotors, tilt, blade stall, compressibility, and motor/controller efficiency can all move the real power requirement away from this idealized result.

Sources: Leishman, _Principles of Helicopter Aerodynamics_, momentum theory in hovering flight and figure of merit; Johnson, _Helicopter Theory_; NASA Technical Memorandum 20210021872, hover induced-velocity and ideal-power notation for rotorcraft momentum theory.
