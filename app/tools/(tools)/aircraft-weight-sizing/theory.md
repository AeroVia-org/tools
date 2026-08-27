## Weight Breakdown Fundamentals

Aircraft weight analysis underpins sizing, performance, and mission planning. The takeoff weight (W₀) is the sum of four primary components.

The basic weight equation is:

$$
W_0 = W_e + W_f + W_p + W_c
$$

where $W_0$ is takeoff weight, $W_e$ is empty weight, $W_f$ is fuel weight, $W_p$ is payload weight, and $W_c$ is crew weight.

Fractions vary by aircraft type and mission. The default workflow uses preset fractions so students and early-stage designers can get a result quickly, while advanced assumptions let known design targets override the preset model.

## Weight Fraction Analysis

Weight fractions are dimensionless ratios that express each weight component as a percentage of takeoff weight. These fractions are crucial for aircraft design and performance analysis.

### Empty Weight Fraction

Notation: $W_e/W_0$.

- Commercial airliners: ~45–50%
- Business jets: ~50–55%
- Military fighters: ~55–65%
- General aviation: ~60–70%
- UAVs: ~65–75%

### Fuel Weight Fraction

Notation: $W_f/W_0$.

- Short range: ~15–25%
- Medium range: ~25–35%
- Long range: ~35–45%
- Ferry: ~40–50%
- Endurance: ~20–30%

### Payload Weight Fraction

Notation: $W_p/W_0$.

- Commercial airliners: ~20–30%
- Cargo aircraft: ~30–40%
- Business jets: ~10–20%
- Military transport: ~15–25%
- General aviation: ~5–15%

### Crew Weight Fraction

Notation: $W_c/W_0$.

- Single pilot: ~2–3%
- Two pilots: ~3–5%
- Commercial crew: ~4–6%
- Military crew: ~3–7%
- UAVs: ~0–2%

## Mission Model & Range–Payload Analysis

We model missions with simple segments: pre-cruise (taxi/takeoff/climb), cruise, post-cruise (descent/approach/landing), and reserves. Cruise and loiter use Breguet relations; other segments are represented by multiplicative fuel fractions.

### Range–Payload Diagram Structure

The range–payload diagram (the "elbow chart") shows the trade-off between payload and range:

**A–B:** Maximum payload, where payload is held constant and range increases by adding fuel until a structural or fuel limit is reached.

**B–C:** Payload–range trade-off, where the aircraft operates near MTOW and range increases by trading payload for fuel.

**C–D:** Maximum ferry range, where payload is zero and the aircraft uses the available fuel capacity.

### Range Equation

$$
R = \frac{V}{c}\left(\frac{L}{D}\right)\ln\left(\frac{W_i}{W_f}\right)
$$

where $R$ is range, $V$ is cruise velocity, $c$ is specific fuel consumption, $L/D$ is lift-to-drag ratio, and $W_i/W_f$ is the cruise weight ratio.

### Endurance (Loiter) Equation

$$
E = \frac{1}{c}\left(\frac{L}{D}\right)\ln\left(\frac{W_i}{W_f}\right)
$$

Range increases with:

- Higher cruise velocity (V)
- Better aerodynamic efficiency (L/D)
- Lower fuel consumption (c)
- Higher fuel fraction ($W_x/W_0$)

We combine segment effects with multiplicative fuel fractions:

$$
f_{\text{total}} = f_{\text{pre}} \times f_{\text{cruise}} \times f_{\text{post}} \times f_{\text{reserve}}
$$

The tool also uses ISA density at the selected cruise altitude to compute dynamic pressure, equivalent airspeed, and a cruise lift coefficient:

$$
q = \frac{1}{2}\rho V^2
$$

$$
C_L = \frac{W/S}{q}
$$

Here $\rho$ comes from the ISA calculator, $V$ is cruise speed, and $W/S$ is wing loading. This makes cruise altitude part of the performance context instead of a passive display value.

This is simple yet captures the key trade-offs for conceptual sizing.

## Presets and Overrides

The default setup is intentionally opinionated: aircraft type and mission type provide usable values for weight fractions, cruise speed, cruise altitude, lift-to-drag ratio, cruise specific fuel consumption, reserve time, wing loading, and thrust-to-weight ratio.

Advanced inputs should be left blank unless the user has a known design target or wants a sensitivity case. When a value is entered, it overrides the preset and the results mark that source. This keeps the main workflow fast while still supporting stronger studies.

- **Lift-to-drag ratio** and **cruise SFC** drive the Breguet range and reserve fuel calculation.
- **Reserve time** changes the loiter reserve included in fuel and endurance.
- **Wing loading** sets the cruise lift coefficient context.
- **Thrust-to-weight ratio** is reported as an early sizing target.

## Aircraft Type Characteristics

Different aircraft types have distinct weight fraction characteristics based on their design mission and operational requirements.

### Commercial Airliners

Optimized for passenger transport with high payload fractions. Empty weight fraction is moderate due to structural requirements for passenger comfort and safety.

### Business Jets

Designed for long-range executive transport. Higher empty weight fraction due to luxury amenities, but excellent fuel efficiency for extended range.

### Military Fighters

High empty weight fraction due to advanced avionics, weapons systems, and structural requirements for high-performance flight.

### Helicopters

Unique weight distribution due to rotor system complexity. Higher empty weight fraction but excellent payload capability for short-range missions.

### General Aviation

Simple, lightweight designs with high empty weight fractions. Limited payload capacity but excellent efficiency for personal and training use.

## Design Iteration Process

Aircraft weight analysis is an iterative process that begins with mission requirements and evolves through multiple design cycles.

1. **Mission Definition** - Define payload, range, and performance requirements
2. **Initial Weight Estimate** - Use statistical correlations to estimate takeoff weight
3. **Component Sizing** - Size engines, fuel tanks, and structural components
4. **Weight Calculation** - Calculate actual component weights and total weight
5. **Convergence Check** - Compare estimated vs. calculated weight, iterate if needed

## Performance Integration

Aircraft weight directly affects all aspects of performance, making weight analysis integral to comprehensive aircraft design.

### Takeoff Performance

- Higher weight requires longer takeoff distance
- Wing loading affects stall speed
- Thrust-to-weight ratio determines climb capability

### Cruise Performance

- Weight affects optimal cruise altitude
- Fuel consumption increases with weight
- Range decreases with higher weight

### Landing Performance

- Higher weight increases landing distance
- Approach speed increases with weight
- Brake energy requirements scale with weight

### Structural Design

- Higher weight requires stronger structure
- Wing loading affects wing design
- Landing gear sizing depends on weight

## Constraints, Reserves & Safety

Weight analysis must respect structural and operational constraints and include regulatory reserves.

### Maximum Takeoff Weight (MTOW)

Certified limit that cannot be exceeded. If computed TOW > MTOW, fuel is reduced first, then payload until feasible, as reflected in the range–payload curve and warnings.

### Center of Gravity Limits

Weight distribution must maintain center of gravity within certified limits for safe flight characteristics and controllability.

### MZFW & Max Fuel

MZFW limits (empty + payload). Max fuel capacity limits usable fuel. Both affect the A–B, B–C, and C–D segments of the range–payload diagram.

### Reserve Fuel

Modeled as a loiter reserve (minutes) using Breguet endurance. Real regulations (VFR/IFR, alternates, weather) vary by jurisdiction and operation.

### Payload Limitations

Maximum payload capacity limited by structural strength, performance requirements, and operational considerations.

## Assumptions and Limits

This calculator is built for conceptual sizing, classroom trade studies, and early mission comparison. It is strongest when the user understands which values are preset and which are overridden.

- **Statistical presets:** Weight fractions are representative defaults, not a full component weight build-up.
- **Mission simplification:** Segment fractions approximate taxi, climb, descent, landing, and reserve effects.
- **Aerodynamic assumptions:** Breguet range depends strongly on $L/D$ and $c$; override these when better data exists.
- **Cruise context:** ISA density, dynamic pressure, equivalent airspeed, and cruise $C_L$ help identify questionable speed, altitude, or wing-loading combinations.
- **Future depth:** Wing-area, stall, climb, propulsion, CG, and structural coupling belong in deeper design layers rather than the default path.

For certification and production design, use detailed component sizing and validated performance models. For AeroVia, the intended direction is to keep this tool powerful by default and progressively editable, not to hide the useful workflow behind warnings.

## References

- **Raymer, D. P.** (2018). "Aircraft Design: A Conceptual Approach" (6th ed.). AIAA Education Series.
- **Roskam, J.** (1985). "Airplane Design" (8 vols.). DARcorporation.
- **Torenbeek, E.** (2013). "Advanced Aircraft Design: Conceptual Design, Analysis and Optimization of Subsonic Civil Airplanes". Wiley.
- **Gudmundsson, S.** (2014). "General Aviation Aircraft Design: Applied Methods and Procedures". Butterworth-Heinemann.
- **FAA.** (2012). "FAR Part 25: Airworthiness Standards: Transport Category Airplanes". Federal Aviation Administration.
- **EASA.** (2012). "CS-25: Certification Specifications for Large Aeroplanes". European Aviation Safety Agency.
