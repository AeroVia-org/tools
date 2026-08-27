For optical tracking, the transverse component of target velocity drives angular rate:

$$
V_\perp = V\sin\theta
$$

$$
\omega = \frac{V_\perp}{R}
$$

The maximum exposure before exceeding a blur angle is:

$$
t*\max = \frac{\theta*\mathrm{blur}}{\omega}
$$

This small-angle model is useful for early sensor and mount sizing. It assumes range is much larger than the motion during one exposure.
At a crossing angle of $0^\circ$ or $180^\circ$, the target moves directly along the line of sight, so the transverse angular rate is zero and this model imposes no motion-blur exposure limit.

Sources: Hecht, _Optics_; standard small-angle kinematics used in optical tracking systems.
