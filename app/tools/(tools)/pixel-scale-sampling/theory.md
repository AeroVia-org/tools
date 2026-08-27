Pixel scale maps camera pixels to angular size on the sky. Comparing that scale with seeing FWHM helps determine whether an imaging system is undersampled, near Nyquist, or oversampled.

## Governing Equations

Angular pixel scale is:

$$
\mathrm{scale} = \frac{206265\,p}{f}
$$

With pixel size and focal length in the same length units, the result is arcseconds per pixel.

Sampling of a seeing disk is:

$$
\mathrm{sampling} = \frac{\mathrm{seeing}_{\mathrm{FWHM}}}{\mathrm{scale}}
$$

Nyquist sampling targets about two pixels across the FWHM:

$$
\mathrm{scale}_{\mathrm{Nyquist}} = \frac{\mathrm{seeing}_{\mathrm{FWHM}}}{2}
$$

## Assumptions

- Square pixels.
- Seeing-limited point spread function.
- Rectilinear telescope/camera projection near the optical axis.
- No binning, drizzle, reducer, barlow, or resampling unless already included in focal length or pixel size.

## Limitations

Real image quality also depends on tracking, focus, optical aberrations, guiding, atmospheric dispersion, demosaicing, and processing workflow.
