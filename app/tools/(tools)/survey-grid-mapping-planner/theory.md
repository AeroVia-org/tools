This tool converts nadir camera geometry and overlap requirements into a lawnmower survey grid. It is intended for
preliminary UAV mapping estimates and photogrammetry planning.

## Equations

For a nadir rectilinear camera, the ground footprint dimensions are:

$$
W_g = H\frac{W_s}{f}
$$

$$
L_g = H\frac{L_s}{f}
$$

where $H$ is altitude above ground, $W_s$ and $L_s$ are sensor dimensions, and $f$ is focal length.

Line spacing from side overlap is:

$$
\Delta_y = W_g(1 - O_s)
$$

Photo spacing from front overlap is:

$$
\Delta_x = L_g(1 - O_f)
$$

Trigger interval at ground speed $V_g$ is:

$$
\Delta t = \frac{\Delta_x}{V_g}
$$

## Assumptions

- Nadir imaging over locally flat terrain.
- Rectilinear camera model with negligible distortion.
- Flight lines are aligned with the area length.
- Terrain relief, wind drift, rolling shutter, DEM-following, and regulatory constraints are not modeled.

## References

- ASPRS Manual of Photogrammetry, nadir image scale and ground sample geometry.
- NASA Earthdata remote sensing glossary and swath concepts.
- Pix4D and photogrammetry mission-planning practice for frontlap and sidelap spacing.
