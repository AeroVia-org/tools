This tool implements two common digital E6B calculations: wind correction for a desired ground track and quick density
altitude from pressure altitude and outside air temperature.

## Wind Triangle

The wind triangle relates aircraft velocity through the air, wind velocity, and ground velocity. With true course
$TC$, wind direction from $WD$, true airspeed $TAS$, and wind speed $W$, the crosswind and headwind components
relative to the desired course are

$$
XW = W\sin(WD - TC)
$$

$$
HW = W\cos(WD - TC)
$$

The wind correction angle is

$$
WCA = \sin^{-1}\left(\frac{XW}{TAS}\right)
$$

and the required true heading is

$$
TH = TC + WCA
$$

Groundspeed is estimated by projecting the airspeed along the course and subtracting the headwind component:

$$
GS = TAS\cos(WCA) - HW
$$

Positive crosswind means the selected convention requires a positive heading correction. Positive headwind lowers
groundspeed; negative headwind is a tailwind.

## Density Altitude

For quick cockpit-style planning, density altitude can be approximated from pressure altitude and ISA temperature
deviation:

$$
DA \approx PA + 120(OAT - T_{ISA})
$$

with altitude in feet and temperature in degrees Celsius. In the troposphere, a common ISA approximation is

$$
T_{ISA} = 15 - 2\left(\frac{PA}{1000}\right)
$$

## Assumptions and Limits

- Wind direction is interpreted as the direction the wind is from, using aviation convention.
- The wind-triangle solution requires wind speed below true airspeed.
- Density altitude uses the common E6B approximation, not a full pressure-density thermodynamic model.
- Magnetic variation, compass deviation, nonstandard pressure setting conversion, humidity, and aircraft performance
  corrections are outside this tool.
- Use aircraft flight manuals and official weather data for operational decisions.

## Units

- Speeds: knots
- Directions/headings/courses: degrees true
- Altitude: feet
- Temperature: degrees Celsius
