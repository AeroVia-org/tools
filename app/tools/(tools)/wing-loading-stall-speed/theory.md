Stall-speed sizing starts with the steady lift equation. At the instant the wing reaches its maximum usable lift
coefficient, lift can no longer increase enough to balance weight at a lower speed:

$$
L = \frac{1}{2}\rho V^2 S C_L
$$

Setting $L=W$ and $C_L=C_{L,\max}$ gives the stall-speed estimate:

$$
V_S = \sqrt{\frac{2W}{\rho S C_{L,\max}}}
$$

The same relation is often written in wing-loading form:

$$
V_S = \sqrt{\frac{2(W/S)}{\rho C_{L,\max}}}
$$

This form makes the design trade clear. A heavier aircraft or smaller wing raises $W/S$ and therefore raises stall
speed. Higher air density or a larger maximum lift coefficient lowers the speed required to generate the same lift.
High-lift devices work mainly by increasing $C_{L,\max}$; altitude and hot-day effects work mainly through lower
$\rho$.

The operating speed reported by the tool is a selected multiple of stall speed:

$$
V_{\mathrm{op}} = kV_S
$$

At that speed, the lift coefficient required for level flight is:

$$
C_{L,\mathrm{req}} = \frac{C_{L,\max}}{k^2}
$$

That value is useful because it shows how much lift-coefficient margin remains before the wing reaches the stall
boundary. For example, flying at $1.3V_S$ requires about $1/1.3^2 \approx 59\%$ of $C_{L,\max}$ in the same density
and loading condition.

This is a preliminary sizing calculation. It assumes steady, unaccelerated, wings-level flight; uses a representative
air density; treats $C_{L,\max}$ as known; and does not include maneuver load factor, gusts, ice contamination,
compressibility, Reynolds-number changes, or certification margins. For banked or maneuvering flight, replace $W$ with
the load-factor-scaled lift requirement $nW$.

Sources: Anderson, _Introduction to Flight_; Raymer, _Aircraft Design: A Conceptual Approach_.
