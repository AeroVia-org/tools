This tool converts between WGS84 geodetic coordinates, Earth-Centered Earth-Fixed (ECEF) Cartesian coordinates,
Universal Transverse Mercator (UTM), and Military Grid Reference System (MGRS) references.

## WGS84 Reference

The WGS84 ellipsoid has semi-major axis $a = 6378137\ \text{m}$ and flattening
$f = 1/298.257223563$. The first eccentricity squared is:

$$
e^2 = f(2 - f)
$$

## Geodetic to ECEF

For geodetic latitude $\phi$, longitude $\lambda$, and ellipsoid height $h$, the prime vertical radius of curvature is:

$$
N = \frac{a}{\sqrt{1 - e^2\sin^2\phi}}
$$

The ECEF position is:

$$
x = (N + h)\cos\phi\cos\lambda
$$

$$
y = (N + h)\cos\phi\sin\lambda
$$

$$
z = (N(1 - e^2) + h)\sin\phi
$$

The inverse ECEF conversion uses Bowring's method with an auxiliary angle, which is stable for typical terrestrial and
near-Earth coordinates, including points near the poles.

## UTM

UTM divides Earth into 60 longitudinal zones, each 6 degrees wide. This tool uses the standard WGS84 Transverse Mercator
projection with scale factor $k_0 = 0.9996$, false easting of $500000\ \text{m}$, and southern hemisphere false northing
of $10000000\ \text{m}$.

UTM is valid from $80^\circ$S to $84^\circ$N. The Norway and Svalbard special zone rules are applied.

## MGRS

MGRS represents a UTM position as a zone, latitude band, 100 km grid square, and optional easting/northing digits. Higher
precision adds more digit pairs:

- 0 digits: 100 km grid square
- 1 digit pair: 10 km
- 2 digit pairs: 1 km
- 3 digit pairs: 100 m
- 4 digit pairs: 10 m
- 5 digit pairs: 1 m

When decoding a truncated MGRS reference, this tool returns the southwest corner of the encoded grid cell.
