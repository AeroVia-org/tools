This tool builds a basic maneuver V-n diagram. A V-n diagram plots load factor $n$ against airspeed and shows where
stall boundaries meet structural limit-load boundaries.

## Stall Boundary

In steady flight, load factor is

$$
n = \frac{L}{W}
$$

For the same configuration and density, lift at stall scales with dynamic pressure, so the load factor available before
stall scales with speed squared:

$$
n = \left(\frac{V}{V_S}\right)^2
$$

Therefore, the speed required to sustain a selected load factor is

$$
V_n = V_S\sqrt{|n|}
$$

## Maneuver Speed

Maneuver speed is where the positive stall boundary intersects the positive limit load factor:

$$
V_A = V_S\sqrt{n_{\mathrm{lim}+}}
$$

Below $V_A$, the aircraft stalls before reaching the positive structural limit. Above $V_A$, structural load factor
becomes the limiting boundary.

## Negative Limit

The negative side uses the same square-root relationship with the magnitude of the negative limit load:

$$
V_{\mathrm{neg}} = V_S\sqrt{|n_{\mathrm{lim}-}|}
$$

This simplified model assumes the same reference stall speed for positive and negative lift. Real aircraft may have
different negative-lift capability.

## Assumptions and Limits

- This is a maneuver envelope, not a complete certification envelope.
- Gust loads, flap limits, compressibility, buffet, control authority, and altitude effects are not included.
- Speeds are treated as equivalent airspeed-style inputs for envelope construction.
- Use certified flight manuals and applicable regulations for operational or certification work.

## Units

- Speeds: meters per second
- Load factors: multiples of weight, expressed in g
