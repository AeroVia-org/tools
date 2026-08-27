**Delta-V (Δv)** is the velocity change a spacecraft must produce to complete burns, transfers, insertions, landings, and correction maneuvers. This tool adds mission phases so you can compare the active plan with the total across every listed phase.

## Governing Equations

The rocket equation relates achievable delta-v to exhaust velocity and mass ratio:

$$
\Delta v = v_e \ln \left(\frac{m_0}{m_1}\right)
$$

The mission budget is the sum of the enabled phase requirements:

$$
\Delta v_{\text{total}} = \sum_i \Delta v_i
$$

Here $v_e$ is effective exhaust velocity, $m_0$ is initial mass, and $m_1$ is final mass after propellant is spent.

## Mission Phase Categories

- **Launch:** Earth surface to orbit, typically 7,500-9,500 m/s before detailed vehicle and loss modeling.
- **Transfer:** Orbit-to-orbit maneuvers (varies widely)
- **Orbital:** In-orbit maneuvers, station keeping, plane changes
- **Landing:** Descent and landing maneuvers
- **Other:** Attitude control, rendezvous, emergency maneuvers

## Common Delta-V Values

The quick-reference values are approximate teaching/planning references. They are useful for first-pass budgets, not substitutes for trajectory optimization.

| Phase                   | Approximate Δv | Use                                                                                            |
| ----------------------- | -------------: | ---------------------------------------------------------------------------------------------- |
| Launch to LEO           |      9,400 m/s | Earth surface to low Earth orbit, including gravity and drag losses                            |
| LEO to GTO              |      2,400 m/s | Low Earth orbit to geostationary transfer orbit                                                |
| GTO to GEO              |      1,500 m/s | Circularization from geostationary transfer orbit to geostationary orbit                       |
| LEO to Moon             |      3,200 m/s | Trans-lunar injection from low Earth orbit                                                     |
| Moon Landing            |      1,800 m/s | Low lunar orbit to lunar surface                                                               |
| Lunar Orbit to Earth    |      1,000 m/s | Trans-Earth injection from lunar orbit                                                         |
| LEO to Mars             |      3,600 m/s | Trans-Mars injection from low Earth orbit                                                      |
| Mars Landing            |      2,000 m/s | Approximate propulsive descent and landing allowance; real EDL varies strongly by architecture |
| Mars Orbit to Earth     |      2,100 m/s | Mars orbit departure to an Earth-transfer trajectory                                           |
| Station Keeping         |    50 m/s/year | Typical annual geostationary station-keeping allowance                                         |
| Deorbit                 |        100 m/s | Small controlled reentry or disposal burn allowance                                            |
| Plane Change (10°)      |      1,400 m/s | Representative low Earth orbit inclination-change cost                                         |
| Altitude Change (100km) |        200 m/s | Representative small low Earth orbit altitude-change allowance                                 |

## Budget Planning Principles

Add margins for navigation uncertainty, burn execution error, launch dispersions, and reserve policy. Critical phases usually deserve higher reserve than routine correction burns. Compare the final budget against propulsion capability using the rocket equation or a dedicated propulsion tool.

## Historical Context

Delta-v budgeting became essential with the space age, starting with early satellite missions. The Apollo program demonstrated the importance of careful Δv planning for complex multi-phase missions. Modern missions like Mars rovers and deep space probes rely heavily on accurate Δv budgets for mission success.
