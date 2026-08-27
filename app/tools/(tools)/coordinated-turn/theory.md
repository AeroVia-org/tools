This tool estimates steady, level, coordinated turn performance from true airspeed and bank angle.

## Assumptions

- The aircraft is in a coordinated turn with no sideslip.
- Altitude and true airspeed are constant.
- Lift balances the combined vertical and centripetal acceleration requirements.
- Standard gravity is used: $g_0 = 9.80665\ \mathrm{m/s^2}$.
- The bank angle must be greater than 0 degrees and less than 89 degrees.

## Equations

For true airspeed $V$, bank angle $\phi$, and standard gravity $g$:

$$
\omega = \frac{g\tan\phi}{V}
$$

$$
R = \frac{V^2}{g\tan\phi}
$$

$$
n = \frac{1}{\cos\phi}
$$

$$
V_{S,\mathrm{turn}} = V_S\sqrt{n}
$$

where $\omega$ is turn rate, $R$ is turn radius, $n$ is load factor, and $V_{S,\mathrm{turn}}$ is the increased stall speed in the
turn.

The bank angle for a standard-rate turn uses $\omega = 3^\circ/\mathrm{s}$:

$$
\phi = \tan^{-1}\left(\frac{\omega V}{g}\right)
$$

## Interpretation

At fixed speed, increasing bank angle increases turn rate and load factor while reducing turn radius. At fixed bank angle,
increasing speed increases turn radius and lowers turn rate. The load factor relationship depends only on bank angle for
steady level turns, so a 60 degree bank corresponds to 2 g regardless of speed.

## Limitations

This is a kinematic flight-mechanics calculator. It does not check whether the aircraft can sustain the requested turn
with available lift, thrust, power, stall margin, buffet margin, structural limits, or pilot operating rules.

## Reference

- Federal Aviation Administration, _Pilot's Handbook of Aeronautical Knowledge_, FAA-H-8083-25C, section on rate and radius of turn.
