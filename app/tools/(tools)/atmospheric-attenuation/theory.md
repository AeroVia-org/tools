Atmospheric attenuation is added to an RF link budget as loss in dB. This tool combines specific attenuation terms over an effective slant path.

## Specific Attenuation

ITU recommendations commonly express atmospheric losses as specific attenuation in dB/km. For a uniform path segment:

$$
A = \gamma L
$$

where `gamma` is the specific attenuation and `L` is the path length.

## Slant Path

For an educational flat-layer approximation, elevation stretches the path through the atmosphere:

$$
L_\mathrm{eff} = \frac{L}{\sin(\epsilon)}
$$

Low elevation angles therefore produce larger atmospheric losses.

## Total Loss

The total attenuation is the sum of gaseous, precipitation, cloud/fog, and miscellaneous losses:

$$
A_\mathrm{total} = A_\mathrm{oxygen} + A_\mathrm{water\ vapor} + A_\mathrm{rain} + A_\mathrm{cloud/fog} + A_\mathrm{misc}
$$

The remaining transmitted power fraction is:

$$
\frac{P_\mathrm{out}}{P_\mathrm{in}} = 10^{-A_\mathrm{total}/10}
$$

## Assumptions and Limits

This tool does not choose the ITU-R coefficients for you. Enter specific attenuation values that you have selected from a reference such as ITU-R P.676 for gaseous attenuation, ITU-R P.838/P.618 for rain attenuation, or ITU-R P.840 for cloud/fog attenuation. The calculator then keeps the link-budget arithmetic and elevation scaling transparent.
