Mass budgeting is a core systems-engineering workflow. Each subsystem reports a current best estimate, immature items carry contingency, and the project holds additional system margin until the design matures.

## Item Contingency

For each budget item:

$$
m_\mathrm{contingency} = m_\mathrm{dry}\frac{c}{100}
$$

$$
m_\mathrm{item} = m_\mathrm{dry} + m_\mathrm{contingency}
$$

Early-phase hardware usually carries larger contingency than mature or heritage hardware.

## System Margin

After item-level contingency is applied, a system-level margin can be held at the spacecraft or mission level:

$$
m_\mathrm{system\ margin} = m_\mathrm{dry+item\ contingency}\frac{c_\mathrm{system}}{100}
$$

The wet mass is:

$$
m_\mathrm{wet} = m_\mathrm{dry+item\ contingency} + m_\mathrm{propellant} + m_\mathrm{system\ margin}
$$

## Launch Capacity Margin

When launch vehicle capacity is known:

$$
m_\mathrm{launch\ margin} = m_\mathrm{launch\ capacity} - m_\mathrm{wet}
$$

$$
\mathrm{launch\ margin\ percent} = \frac{m_\mathrm{launch\ margin}}{m_\mathrm{launch\ capacity}}\times 100
$$

Positive margin means the design still fits within the assumed capability. Negative margin means the mass budget exceeds the allocation.

## Limitations

This tool is a transparent mass-rollup calculator. It does not estimate subsystem masses from geometry, technology readiness, structural load paths, propellant sizing, or packaging. Use it as a budget and margin tracker, then connect it to more detailed subsystem sizing tools as the design matures.
