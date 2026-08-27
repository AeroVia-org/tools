Ground sample distance is the ground length represented by one image pixel. It is a practical planning number for UAV mapping, aerial survey, and nadir satellite imaging.

## Governing Equations

For nadir imaging over flat terrain:

$$
GSD = \frac{Hp}{f}
$$

Where:

- H is altitude above ground.
- p is pixel pitch.
- f is focal length.

The image footprint is:

$$
w_{\mathrm{ground}} = GSD\,N_{\mathrm{width}}, \quad h_{\mathrm{ground}} = GSD\,N_{\mathrm{height}}
$$

## Assumptions

- Camera points straight down.
- Ground is locally flat.
- Lens distortion is ignored.
- Altitude is above ground level, not above mean sea level.
- Pixel pitch and focal length use consistent physical units.

## Limitations

Terrain relief, camera tilt, rolling shutter, distortion correction, orthorectification, motion blur, atmospheric seeing, and DEM quality can all change usable map resolution. Treat this as a planning estimate before photogrammetry processing.
