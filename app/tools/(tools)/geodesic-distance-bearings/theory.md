The calculator uses a spherical Earth great-circle model. The central angle follows the haversine relation:

$$
a = \sin^2\frac{\Delta\phi}{2} + \cos\phi_1\cos\phi_2\sin^2\frac{\Delta\lambda}{2}
$$

$$
c = 2\operatorname{atan2}(\sqrt{a},\sqrt{1-a}), \quad d = Rc
$$

Initial and final bearings are computed from the great-circle course angles. For high-precision surveying, use an ellipsoidal geodesic method.

Sources: NOAA geodesy references; ICAO Doc 9674, WGS-84 Manual.
