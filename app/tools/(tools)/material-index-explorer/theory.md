Material indices compare candidate materials after the geometry-independent part of a design problem has been separated
from the material-dependent part. For a stiffness-limited tension member,

$$
k = \frac{EA}{L}
$$

so the required area is

$$
A = \frac{kL}{E}
$$

and the member mass is

$$
m = \rho A L = \frac{\rho k L^2}{E}
$$

For the same length and target stiffness, minimum mass therefore favors the largest

$$
M = \frac{E}{\rho}
$$

This is the specific stiffness index. Similar first-order indices are used for other idealized cases:

- Tension stiffness: \(E/\rho\)
- Beam bending stiffness: \(E^{1/2}/\rho\)
- Plate bending stiffness: \(E^{1/3}/\rho\)
- Tension strength: \(\sigma_y/\rho\)
- Beam bending strength: \(\sigma_y^{2/3}/\rho\)

The reference tie calculation also checks a strength-limited area,

$$
A_\sigma = \frac{F}{\sigma_y}
$$

and reports whichever of stiffness or strength requires more mass. The built-in material values are approximate
screening values for early trade studies; real material selection still needs grade, temperature, fatigue, joining,
manufacturing direction, environment, fracture toughness, availability, and certification checks.

Sources: Ashby, _Materials Selection in Mechanical Design_, material indices for minimum-mass design; Bruhn,
_Analysis and Design of Flight Vehicle Structures_, axial member stiffness and strength sizing.
