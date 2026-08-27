A circular aperture cannot focus a point source into a mathematical point. Diffraction spreads the energy into an Airy
pattern: a bright central lobe surrounded by weaker rings. For two equal point sources, the common Rayleigh criterion
places the first dark ring of one Airy pattern through the center of the other. The angular separation is:

$$
\theta_R = 1.22\frac{\lambda}{D}
$$

where $\theta_R$ is in radians, $\lambda$ is wavelength, and $D$ is aperture diameter. Larger apertures reduce the angle;
longer wavelengths increase it. The constant 1.22 comes from the first zero of the circular-aperture diffraction
pattern.

For a distant target at slant range $R$, the small-angle approximation converts that angular criterion to linear
separation:

$$
s_R \approx R\theta_R
$$

The tool reports this separation as the diffraction-limited target-plane resolution. It also reports twice this value as
the first-dark Airy disk diameter on the target plane, useful when thinking about the full central lobe footprint rather
than the Rayleigh separation between two points.

This is an optical diffraction floor, not a full imaging-system resolution model. Real sensors can be worse because of
detector pixel pitch, optical aberrations, jitter, atmospheric seeing, motion smear, signal-to-noise ratio, reconstruction
method, and contrast. For remote sensing, compare this result with ground sample distance and the modulation transfer
function before treating it as an achievable resolved feature size.

Sources: Eugene Hecht, _Optics_; Joseph W. Goodman, _Introduction to Fourier Optics_; NASA optical communications and
imaging references use the same circular-aperture Rayleigh form for diffraction-limited angular resolution.
