Compressor and fan preliminary design often starts with blade tip speed because it links rotor diameter, shaft speed,
compressibility, mechanical stress, and stage loading. The blade tip travels one circumference per revolution, so

$$
U_{\mathrm{tip}} = \pi D \frac{N}{60}
$$

where $D$ is rotor diameter in meters and $N$ is rotational speed in revolutions per minute.

The relevant compressibility check compares this blade speed with the inlet speed of sound. NASA Glenn gives the
perfect-gas speed of sound relation as

$$
a = \sqrt{\gamma R T}
$$

where $T$ is absolute inlet temperature. The tip Mach number used by this tool is therefore

$$
M_{\mathrm{tip}} = \frac{U_{\mathrm{tip}}}{a}
$$

Tip Mach is not the same as the blade relative Mach number in a full compressor velocity triangle, because relative Mach
also depends on axial velocity, swirl, blade metal angle, and local radius. It is still a useful first warning flag for
transonic blade-tip operation and for comparing candidate diameters and spool speeds.

Corrected speed is used to compare compressor operating points at different inlet temperatures:

$$
N_c = N \sqrt{\frac{T_{\mathrm{ref}}}{T}}
$$

with $T_{\mathrm{ref}} = 288.15~\mathrm{K}$ in this tool. A hotter inlet reduces corrected speed for the same mechanical
rpm; a colder inlet increases it. This is why compressor maps are normally read using corrected or referred speed rather
than raw shaft rpm.

This calculation does not model annulus area, axial Mach number, flow coefficient, stage pressure ratio, corrected mass
flow, surge margin, blade stress, or real-gas changes at high temperature. Use it as an early compressor screening
quantity before moving to a compressor map or detailed mean-line design.

Sources: Mattingly, _Elements of Propulsion_; NASA Glenn Research Center, _Speed of Sound_; NASA Glenn Research Center,
_Turbomachinery Facilities_ and NASA turbomachinery corrected-speed usage in compressor performance work.
