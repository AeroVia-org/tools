Oblique shock waves are a fundamental phenomenon in supersonic aerodynamics. Unlike normal shock waves, which are perpendicular to the flow direction, oblique shocks are inclined at an angle. They occur when a supersonic flow (Mach number $M_1 > 1$) encounters a sharp compressive corner or is deflected by an object, such as a wedge. This deflection forces the streamlines to turn, creating a thin region of abrupt changes in flow properties.

Across an oblique shock, the static pressure, temperature, and density of the gas increase, while the Mach number decreases. However, unlike a normal shock where the downstream flow ($M_2$) is always subsonic, the flow after an oblique shock can be either supersonic (weak shock) or subsonic (strong shock), depending on the upstream Mach number and the deflection angle. The total temperature ($T_0$) remains constant across the shock, but the total pressure ($p_0$) decreases due to the irreversible nature of the shock (entropy increases).

## Key Parameters

- **Upstream Mach Number ($M_1$):** The Mach number of the flow before encountering the shock. It must be greater than 1.
- **Deflection Angle ($\theta$ or $\delta$):** The angle through which the flow is turned by the corner or wedge. This is a primary input for calculations.
- **Wave Angle ($\beta$ or $\sigma$):** The angle the shock wave makes with the direction of the upstream flow. $\beta$ is always greater than the Mach angle $\mu = \sin^{-1}(1/M_1)$ and less than $90^\circ$.
- **Specific Heat Ratio ($\gamma$):** A property of the gas, typically 1.4 for air.
- **Downstream Mach Number ($M_2$):** The Mach number of the flow after passing through the shock.

## The θ-β-M Relationship

The relationship between the deflection angle $\theta$, wave angle $\beta$, and upstream Mach number $M_1$ is crucial for analyzing oblique shocks. It is given by the following equation:

$$
\tan\theta = 2\cot\beta\,
\frac{M_1^2\sin^2\beta - 1}{M_1^2\left(\gamma + \cos 2\beta\right) + 2}
$$

For a given $M_1$ and $\theta$, this equation can have:

- **Two solutions for $\beta$:** A smaller $\beta$ corresponds to a "weak" shock (usually supersonic $M_2$), and a larger $\beta$ corresponds to a "strong" shock (usually subsonic $M_2$). In external aerodynamics, the weak solution is most commonly observed.
- **One solution for $\beta$:** This occurs at the maximum deflection angle ($\theta_{\max}$).
- **No real solution for $\beta$:** If $\theta > \theta_{\max}$, the shock detaches from the corner and forms a curved bow shock ahead of the body.

## Calculating Flow Properties

Once the wave angle $\beta$ is determined, the properties downstream of the shock can be calculated. These calculations often involve treating the oblique shock as a normal shock with an upstream Mach number equal to the component of $M_1$ normal to the shock wave:

$$
M_{1n} = M_1\sin\beta
$$

Key property ratios across the shock include:

### Pressure Ratio (p₂/p₁)

$$
\frac{p_2}{p_1} = 1 + \frac{2\gamma}{\gamma + 1}\left(M_1^2\sin^2\beta - 1\right)
$$

### Density Ratio (ρ₂/ρ₁)

$$
\frac{\rho_2}{\rho_1} =
\frac{\left(\gamma + 1\right)M_1^2\sin^2\beta}
{\left(\gamma - 1\right)M_1^2\sin^2\beta + 2}
$$

### Temperature Ratio (T₂/T₁)

$$
\frac{T_2}{T_1} = \frac{p_2/p_1}{\rho_2/\rho_1}
$$

### Downstream Mach Number (M₂)

The downstream normal Mach number is

$$
M_{2n}^2 =
\frac{1 + \frac{\gamma - 1}{2}M_1^2\sin^2\beta}
{\gamma M_1^2\sin^2\beta - \frac{\gamma - 1}{2}}
$$

and the downstream Mach number is recovered from the post-shock flow direction:

$$
M_2 = \frac{M_{2n}}{\sin\left(\beta - \theta\right)}
$$

### Total Pressure Ratio (p₀₂/p₀₁)

This ratio is always less than 1, indicating a loss of total pressure.

$$
\frac{p_{02}}{p_{01}} =
\left[
\frac{\left(\gamma + 1\right)M_1^2\sin^2\beta}
{\left(\gamma - 1\right)M_1^2\sin^2\beta + 2}
\right]^{\gamma/(\gamma - 1)}
\left[
\frac{\gamma + 1}
{2\gamma M_1^2\sin^2\beta - \left(\gamma - 1\right)}
\right]^{1/(\gamma - 1)}
$$

## Applications

Oblique shocks are critical in the design of supersonic vehicles, such as aircraft and missiles. They are used in engine inlets (e.g., wedge-shaped intakes) to compress incoming air efficiently before it enters the combustion chamber. Airfoils designed for supersonic flight also utilize oblique shocks to generate lift and manage drag.

This calculator helps visualize and quantify these complex interactions based on your inputs. The $\theta$-$\beta$-$M$ relation is solved numerically to find the wave angle $\beta$, and subsequently, other downstream properties are calculated.
