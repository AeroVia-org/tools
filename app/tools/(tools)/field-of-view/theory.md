Rectilinear field of view comes from the sensor dimension and focal length. The same geometry estimates footprint at a known target range.

## Governing Equations

Angular field of view is:

$$
FOV = 2\tan^{-1}\left(\frac{d_{\mathrm{sensor}}}{2f}\right)
$$

Sensor size from pixels and pitch is:

$$
d_{\mathrm{sensor}} = N_{\mathrm{pixels}}p
$$

At range R, the footprint is:

$$
\mathrm{footprint} = \frac{R d_{\mathrm{sensor}}}{f}
$$

## Assumptions

- Rectilinear lens or telescope projection.
- Pixel pitch is square.
- Target surface is perpendicular to the optical axis.
- Distortion and focus breathing are ignored.

## Limitations

Fisheye lenses, cropped video modes, reducers/barlows, distortion correction, sensor binning, and off-axis targets require more detailed optical modeling.
