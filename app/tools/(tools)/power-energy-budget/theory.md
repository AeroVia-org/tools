This tool sizes a first-order spacecraft electrical power subsystem from orbit sunlight, eclipse, load energy,
efficiency losses, battery depth of discharge, solar-array degradation, and margin.

## Equations

Load energy per orbit is:

$$
E_\mathrm{load} = P_\mathrm{avg} \frac{t_\mathrm{orbit}}{60}
$$

Eclipse load energy is:

$$
E_\mathrm{eclipse} = P_\mathrm{avg}\frac{t_\mathrm{eclipse}}{60}
$$

The battery capacity needed before depth-of-discharge margin is:

$$
E_\mathrm{battery} =
\frac{E_\mathrm{eclipse}}{\eta_\mathrm{dist}\mathrm{DOD}}
$$

Solar-array energy in sunlight must cover sunlight loads and recharge eclipse energy:

$$
E_\mathrm{array} =
\frac{E_\mathrm{sun}}{\eta_\mathrm{dist}} +
\frac{E_\mathrm{eclipse}}{\eta_\mathrm{dist}\eta_\mathrm{battery}}
$$

Required beginning-of-life array power is:

$$
P_\mathrm{BOL} =
\frac{E_\mathrm{array}}{t_\mathrm{sun}/60}
\left(\frac{1 + M}{1 - D}\right)
$$

where $M$ is the power margin fraction and $D$ is the array degradation fraction.

## Assumptions

- Average load is representative over the full orbit.
- Battery energy is sized only for eclipse operation.
- Array power is generated only during sunlight.
- Thermal, pointing, seasonal beta-angle, regulator topology, and load-shedding logic are outside this first-order model.

## References

- NASA Systems Engineering Handbook, subsystem budgeting and margin practice.
- NASA Small Spacecraft Technology State of the Art, spacecraft electrical power subsystem overview.
- Wertz, Everett, and Puschell, _Space Mission Engineering_, spacecraft power and energy budget conventions.
