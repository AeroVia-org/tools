# Atmosphere reference data

`generate-ussa1976.py` produces `../logic/ussa1976-data.ts` for the calculator's optional 86–1000 km upper profile. The default lower profile is calculated directly in `../logic/isa-atmosphere.ts`.

The source is NASA/NOAA/USAF's [U.S. Standard Atmosphere, 1976](https://ntrs.nasa.gov/api/citations/19770009539/downloads/19770009539.pdf): printed pp.1–6 for constants, pp.8–15 for equations, and Table VIII (pp.211, 214–215) for species verification. [NASA SP-398](https://ntrs.nasa.gov/api/citations/19770003812/downloads/19770003812.pdf), pp.5–9 and 13–21, explains the upper-model construction. Keep the historical constants together to reproduce this reference.

## Generate and verify

From the repository root, using Python 3 with no extra dependencies:

```sh
# Regenerate the committed lookup.
python3 packages/backend/tools/reference/generate-ussa1976.py

# Verify the equations and confirm that the committed lookup matches.
python3 packages/backend/tools/reference/generate-ussa1976.py --verify --check
```

The generator integrates six neutral species with 10 m RK4 steps. Verification compares 20 m and 10 m integration, checks published species examples, and measures bulk interpolation error at every 10 m sample. The lookup stores log pressure and density at 250 m intervals through 150 km and 1 km intervals thereafter. Temperature is calculated analytically at runtime.

## Numerical details to preserve

- The lower model uses geopotential layer boundaries; public inputs and outputs use geometric altitude.
- Upper pressure and density are normalized at 86 km to meet the lower endpoint. The correction is below 0.0011%.
- Sampled pressure/density interpolation error plus join normalization stays below 0.02%. This is a numerical allowance, not accuracy against the real atmosphere or a proof between samples.
- Rounded source coefficients leave temperature jumps below 0.0003 K. Temperature inversion verifies isolated candidates against the forward calculation, so a jump cannot create a false solution.
- Runtime pressure inversion uses the same bounded forward profile. No operation extrapolates outside the selected model's range.
