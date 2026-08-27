An eccentric rivet or bolt group is usually reduced to two effects at the fastener-group centroid: a direct shear force and an in-plane moment. For equal fasteners on a circular pattern, the direct component is shared equally:

$$
F_d = \frac{|P|}{n}
$$

The moment-induced component follows the same elastic distribution used in the NASA fastener design manual:

$$
F_m = \frac{|M|r}{\sum r_i^2}
$$

For a circular pattern where every fastener has the same radius $r$, this reduces to:

$$
F_m = \frac{|M|}{nr}
$$

The load on an individual fastener is the vector sum of the direct component and the tangential moment component at that fastener. Depending on where the fastener sits around the group, the moment component can align with, oppose, or sit nearly perpendicular to the direct shear. This tool reports the conservative aligned value

$$
F_{\max} = F_d + F_m
$$

and also keeps the orthogonal check

$$
F_\perp = \sqrt{F_d^2 + F_m^2}
$$

for comparison with common simplified hand examples.

## Assumptions

- Fasteners are equal size and equally spaced on a circular bolt or rivet pattern.
- The connected plates are treated as rigid compared with the fasteners, so the elastic fastener-group method applies.
- The input moment is the in-plane moment about the fastener-group centroid.
- The result is a force per fastener, not a bearing, net-section, tear-out, fatigue, preload, or joint-slip check.
- Unequal fastener sizes, noncircular patterns, prying, eccentric tension, and nonlinear instantaneous-center methods require a fuller joint analysis.

## References

Barrett, NASA Reference Publication 1228, [_Fastener Design Manual_](https://ntrs.nasa.gov/api/citations/19900009424/downloads/19900009424.pdf); Bruhn, _Analysis and Design of Flight Vehicle Structures_; Shigley, _Mechanical Engineering Design_.
