This tool estimates the instantaneous decay rate of a nearly circular low-Earth orbit when atmospheric drag is the only perturbation. It is best used for sizing trades and sensitivity checks, not final lifetime prediction, because thermospheric density can vary by orders of magnitude with solar activity, geomagnetic activity, local time, and attitude.

The drag acceleration magnitude follows the standard dynamic-pressure form used in orbit determination:

$$
a_D = \frac{1}{2}\rho V^2\frac{C_DA}{m}
$$

The inverse of $C_D A / m$ is the ballistic coefficient used here:

$$
BC = \frac{m}{C_DA}
$$

Lower ballistic coefficient means more drag acceleration for the same density and orbital speed. NASA's SmallSat deorbit guidance describes the same design lever: increasing drag area or lowering mass-to-area ratio accelerates passive decay.

For a circular orbit, the speed and specific orbital energy are

$$
V = \sqrt{\frac{\mu}{r}}, \qquad \epsilon = -\frac{\mu}{2a}
$$

With drag acting opposite velocity, the specific mechanical energy changes at approximately

$$
\frac{d\epsilon}{dt} = -a_D V
$$

For a circular orbit where $a \approx r$, differentiating $\epsilon = -\mu/(2a)$ gives the semi-major-axis decay magnitude:

$$
\left|\dot{a}\right| = \frac{2a^2a_DV}{\mu}
$$

The visualization draws the next-day orbit inward with exaggerated spacing so the direction of the effect is visible. The numeric value remains the actual first-order estimate from the equations above.

Sources: Vallado, _Fundamentals of Astrodynamics and Applications_; NASA Small Spacecraft Technology State of the Art, "Deorbit Systems"; NASA/ILRS ANDE atmospheric drag paper, AAS 07-265.
