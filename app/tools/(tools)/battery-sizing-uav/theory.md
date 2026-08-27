Battery sizing starts from the mission energy requirement. Once average electrical power and target endurance are known, the required pack energy and capacity follow directly.

## Governing Equations

Usable mission energy is:

$$
E_{\mathrm{usable}} = P_{\mathrm{average}}t_{\mathrm{hours}}
$$

Pack energy including reserve is:

$$
E_{\mathrm{pack}} = \frac{E_{\mathrm{usable}}}{1 - r/100}
$$

Required capacity is:

$$
C_{Ah} = \frac{E_{\mathrm{pack}}}{V_{\mathrm{nominal}}}
$$

Average current is:

$$
I_{\mathrm{average}} = \frac{P_{\mathrm{average}}}{V_{\mathrm{nominal}}}
$$

## Assumptions

- Average electrical power is known from tests, logs, or a separate propulsion estimate.
- Nominal voltage is representative for energy and current planning.
- Reserve is kept unused.
- C-rating is treated as a continuous-current limit.

## Limitations

This tool does not model voltage sag, battery age, cold-temperature derating, burst current, propeller efficiency, climb segments, wind, payload drag, or regulatory reserves. Validate pack choice with bench testing and flight logs.
