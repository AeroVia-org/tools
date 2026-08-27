This tool estimates runway ground roll using a constant-acceleration model. It is designed for first-pass engineering
checks and classroom sensitivity studies, not operational dispatch.

## Takeoff Ground Roll

For constant average acceleration from rest to liftoff speed,

$$
s_{TO} = \frac{V_{LOF}^2}{2a}
$$

where $V_{LOF}$ is liftoff speed and $a$ is average acceleration. The tool estimates liftoff speed from stall speed:

$$
V_{LOF} = k_{LOF} V_S
$$

The required runway field includes the selected safety factor:

$$
s_{\mathrm{req},TO} = s_{TO} \cdot SF_{TO}
$$

## Landing Ground Roll

For landing ground roll after touchdown,

$$
s_L = \frac{V_{TD}^2}{2d}
$$

where $V_{TD}$ is touchdown speed and $d$ is average deceleration. Approach speed is commonly related to stall speed,
then touchdown speed is modeled as a fraction of approach speed:

$$
V_{APP} = k_{APP}V_S
$$

$$
V_{TD} = k_{TD}V_{APP}
$$

The landing required runway is

$$
s_{\mathrm{req},L} = s_L \cdot SF_L
$$

## Runway Margin

Runway margin compares required runway with available runway:

$$
\mathrm{margin} = \mathrm{runway}_{\mathrm{available}} - \mathrm{runway}_{\mathrm{required}}
$$

Positive margin indicates the selected assumptions fit within the runway. Negative margin indicates the assumptions
exceed available runway.

## Assumptions and Limits

- Acceleration and deceleration are treated as average constants.
- Rotation distance, screen height, obstacle clearance, flare, airborne distance, slope, wind, density altitude,
  contamination, braking energy limits, and regulatory field-length rules are not modeled.
- Real takeoff and landing planning must use the aircraft flight manual or POH.
- The visualization is scaled for readability; the numeric results are the authoritative outputs.

## Units

- Speeds: meters per second
- Acceleration and deceleration: meters per second squared
- Runway distances and margins: meters
