A launch site cannot directly enter every orbital inclination. Without a dogleg, plane-change burn, or special steering,
the minimum directly reachable inclination is the magnitude of the launch-site latitude:

$$
i_{\min} = |\phi|
$$

This tool uses a simplified inertial launch-plane geometry and reports $A$ as an east-relative angle in the local tangent
plane. In this convention, $A = 0^\circ$ is due east, positive $A$ tilts the initial ground track north of east, and the
paired southward branch is reported as $360^\circ - A$.

The spherical-triangle relationship used here is

$$
\cos A = \frac{\cos i}{\cos \phi}
$$

where $i$ is the target orbital inclination and $\phi$ is launch latitude. If $i < |\phi|$, the expression has no direct
real-valued launch solution in this simplified model, so the tool returns `null` for both azimuth branches.

Many launch operations quote compass azimuth from north rather than east-relative angle from due east. Convert
conventions before treating this result as a range heading. This estimate also ignores Earth rotation, launch-site
longitude, launch time, target right ascension of ascending node, yaw steering, doglegs, range safety corridors,
atmospheric flight constraints, and gravity-turn dynamics. Use a trajectory optimizer and range constraints for a
flight-ready launch azimuth.

Sources: Vallado, _Fundamentals of Astrodynamics and Applications_; Wertz, _Space Mission Engineering_; NASA, _Basics
of Space Flight_, launch chapter.
