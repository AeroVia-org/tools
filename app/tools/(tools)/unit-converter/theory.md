Unit conversion keeps a physical quantity unchanged while expressing it in another unit. The calculator converts by moving through a base unit for the selected category.

## Conversion Method

For units in the same category, each unit has a factor relative to a base unit:

$$
\mathrm{value}_{\mathrm{base}} = \mathrm{value}_{\mathrm{from}} f_{\mathrm{from}}, \quad \mathrm{value}_{\mathrm{to}} = \frac{\mathrm{value}_{\mathrm{base}}}{f_{\mathrm{to}}}
$$

For example, length conversions use meters as the base unit. Since $1\ \mathrm{km} = 1000\ \mathrm{m}$, converting $1000\ \mathrm{m}$ to kilometers gives:

$$
\frac{1000\ \mathrm{m}}{1000} = 1\ \mathrm{km}
$$

## Assumptions

- The input and output units must belong to the same physical category.
- Multiplicative conversions are used for the supported unit set.
- Temperature conversions are handled with the required offset because Celsius, Fahrenheit, Kelvin, and Rankine do not share the same zero point.

## Interpretation

Unit conversion does not change the measured quantity. It only changes the scale used to report it. Keeping conversions centralized helps avoid mistakes when moving between aerodynamic, orbital, propulsion, and mission-planning calculations.

## References

- NIST Special Publication 811, _Guide for the Use of the International System of Units_.
- BIPM, _The International System of Units (SI Brochure)_.
