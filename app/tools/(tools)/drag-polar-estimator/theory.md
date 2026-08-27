The parabolic drag polar approximates drag coefficient as:

$$
C_D = C_{D0} + K C_L^2
$$

Two measured lift-drag points determine $K$ and $C_{D0}$. The tool then evaluates drag at the target $C_L$ and estimates best lift-to-drag performance:

$$
C_{L,\mathrm{opt}} = \sqrt{\frac{C_{D0}}{K}}, \quad
\left(\frac{L}{D}\right)_{\max} = \frac{1}{2\sqrt{C_{D0}K}}
$$

This is a preliminary aircraft performance model. It assumes the two input points lie in the range where a quadratic polar is appropriate.

Sources: Anderson, _Aircraft Performance and Design_; Raymer, _Aircraft Design: A Conceptual Approach_.
