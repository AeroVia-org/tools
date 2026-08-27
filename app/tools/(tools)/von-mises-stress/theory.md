This tool treats the input as a two-dimensional plane-stress state at one material point:

$$
\boldsymbol{\sigma} =
\begin{bmatrix}
\sigma_x & \tau_{xy} \\
\tau_{xy} & \sigma_y
\end{bmatrix}
$$

The principal stresses are found by rotating the element until the in-plane shear stress is zero:

$$
\sigma_{1,2} = \frac{\sigma_x + \sigma_y}{2}
\pm
\sqrt{\left(\frac{\sigma_x - \sigma_y}{2}\right)^2 + \tau_{xy}^2}
$$

The same square-root term is the in-plane Mohr-circle radius, so it is also the maximum in-plane shear stress. The principal-axis angle used in the visualization is:

$$
\theta_p = \frac{1}{2}\tan^{-1}\left(\frac{2\tau_{xy}}{\sigma_x-\sigma_y}\right)
$$

For ductile, isotropic metals, the von Mises criterion compares the distortion-energy equivalent stress with the material yield strength. In plane stress the equivalent stress is:

$$
\sigma_\mathrm{vm} =
\sqrt{\sigma_x^2 - \sigma_x\sigma_y + \sigma_y^2 + 3\tau_{xy}^2}
$$

The same yield surface can be drawn in the principal-stress plane as:

$$
\sigma_1^2 - \sigma_1\sigma_2 + \sigma_2^2 = S_y^2
$$

A point inside this ellipse has elastic margin under the von Mises criterion. A point on the ellipse is at first yield, and a point outside it exceeds the specified yield strength:

$$
\mathrm{utilization} = \frac{\sigma_\mathrm{vm}}{S_y},
\qquad
\mathrm{SF} = \frac{S_y}{\sigma_\mathrm{vm}}
$$

The safety factor is intentionally reported as unavailable when the applied stress state is exactly zero, because division by zero would otherwise produce a non-physical infinite value.

Assumptions and limits:

- Plane stress only: $\sigma_z$, $\tau_{xz}$, and $\tau_{yz}$ are not included.
- Intended for ductile materials where von Mises/distortion-energy yield is appropriate.
- Yield strength should be an allowable or design value from the material basis being used, not a generic catalog ultimate strength.
- The calculation checks local elastic yield only; it does not check buckling, fatigue, fracture, stress concentrations, or combined load interaction rules from a certification standard.

Sources: Shigley, _Mechanical Engineering Design_; Bruhn, _Analysis and Design of Flight Vehicle Structures_; NASA GSFC Engineering Technology Directorate, [_FEMCI - The Book_](https://etd.gsfc.nasa.gov/wp-content/uploads/2025/04/FEMCI-The-Book.pdf), Yield Stress Notes.
