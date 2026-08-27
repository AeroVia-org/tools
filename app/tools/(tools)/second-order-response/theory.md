Many aircraft autopilot, actuator, attitude-control, and structural-mode checks begin with the standard closed-loop
second-order transfer function:

$$
\frac{Y(s)}{R(s)} = \frac{\omega_n^2}{s^2 + 2\zeta\omega_n s + \omega_n^2}
$$

Here $\omega_n$ is the natural frequency in rad/s and $\zeta$ is the damping ratio. For an underdamped system
$(0 < \zeta < 1)$, the damped natural frequency is

$$
\omega_d = \omega_n\sqrt{1-\zeta^2}
$$

and the unit-step response is

$$
\begin{aligned}
y(t) &= 1 - e^{-\zeta\omega_n t}\Phi(t) \\
\Phi(t) &= \cos(\omega_d t) + \frac{\zeta}{\sqrt{1-\zeta^2}}\sin(\omega_d t)
\end{aligned}
$$

The first peak occurs at

$$
t_p = \frac{\pi}{\omega_d}
$$

with percent overshoot

$$
M_p = 100e^{-\zeta\pi/\sqrt{1-\zeta^2}}
$$

The settling-time estimate in this tool comes from the exponential decay term. For a selected final-value band $\delta$,

$$
t_s = \frac{-\ln(\delta)}{\zeta\omega_n}
$$

so the common 2 percent rule is approximately $t_s \approx 4/(\zeta\omega_n)$.

## Assumptions

- The model is a normalized, linear, time-invariant second-order system with unity DC gain.
- Inputs are small enough that actuator saturation, rate limits, deadband, and nonlinear flight dynamics are not active.
- Overshoot and peak time are reported only for the underdamped case. Critically damped and overdamped responses are
  treated as monotonic, so peak metrics are intentionally returned as `null`.
- The settling time is an envelope estimate; exact entry into the band can differ slightly for lightly damped responses.
- The result is a controls-screening estimate, not a replacement for time-domain simulation of the full vehicle or
  control loop.

Sources: Ogata, _Modern Control Engineering_; Franklin, Powell, and Emami-Naeini, _Feedback Control of Dynamic Systems_.
