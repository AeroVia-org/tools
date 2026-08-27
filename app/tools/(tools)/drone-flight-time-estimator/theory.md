Flight time is fundamentally an energy-budget problem when average electrical power is already known from testing, logs, or a motor/propeller estimate.

## Governing Equations

Battery energy is:

$$
E_{\mathrm{total}} = C_{Ah}V
$$

Usable energy after reserve is:

$$
E_{\mathrm{usable}} = E_{\mathrm{total}}\left(1 - \frac{r}{100}\right)
$$

Estimated flight time is:

$$
t_{\mathrm{minutes}} = 60\frac{E_{\mathrm{usable}}}{P_{\mathrm{average}}}
$$

Where P_average is average electrical power in watts.

## Assumptions

- Capacity is usable rated capacity at the selected discharge conditions.
- Voltage is nominal pack voltage.
- Average power represents the planned flight profile.
- Reserve is kept unused for landing, go-around, wind, and battery health.

## Limitations

This tool does not predict propeller efficiency, induced power, payload drag, wind, climb segments, cold battery derating, voltage sag, battery aging, or regulatory reserve requirements. Use flight logs or bench data to choose average power.
