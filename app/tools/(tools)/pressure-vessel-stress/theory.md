Thin pressure vessels carry internal pressure mostly through membrane stress in the shell wall. Cylinders and spheres distribute that load differently, which is why a cylindrical hoop stress is twice its longitudinal stress while a sphere has equal membrane stresses.

## Thin-Wall Cylinder

For a closed-end cylinder:

$$
\sigma_{\mathrm{hoop}} = \frac{pr}{t}, \quad \sigma_{\mathrm{longitudinal}} = \frac{pr}{2t}
$$

## Thin-Wall Sphere

For a spherical shell:

$$
\sigma_{\mathrm{membrane}} = \frac{pr}{2t}
$$

Where:

- p is internal pressure.
- r is mean shell radius.
- t is wall thickness.

## Thin-Wall Validity

This tool flags the thin-wall assumption as acceptable when:

$$
\frac{r}{t} \ge 10
$$

Below that range, radial stress gradients matter and thick-wall Lamé equations are more appropriate.

## Assumptions

- Uniform internal pressure.
- Thin, isotropic shell with membrane stress behavior.
- No external pressure, thermal stress, bending, cutouts, weld efficiency, stress concentrations, or local buckling.
- Radius and thickness use consistent units.

## Limitations

This is an educational sizing calculator, not a code-compliance pressure vessel design tool. Real tanks and pressure vessels require proof factors, joint efficiencies, fracture control, fatigue, leak-before-burst checks, compatibility, and applicable standards.
