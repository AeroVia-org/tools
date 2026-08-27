Thin-walled aircraft structure is often treated as a collection of skins, webs, and stringers carrying a line load rather than a stress distributed over a large solid area. For a local station in an open thin-wall section, the elastic beam shear-flow estimate is

$$
q(s) = \frac{VQ(s)}{I}
$$

where $q$ is shear flow in newtons per meter, $V$ is the transverse shear force, $I$ is the second moment of area about the neutral axis, and $Q(s)$ is the first moment of the area on one side of the wall cut:

$$
Q(s) = \int_A y\,dA
$$

Once the line load is known, the average wall shear stress follows from the wall thickness:

$$
\tau = \frac{q}{t}
$$

The sign of $q$ depends on the chosen wall coordinate $s$, the sign convention for $V$, and which side of the cut is used for $Q$. A negative result should usually be read as the same magnitude acting opposite the positive wall path, not as a different stress law.

## Assumptions

- The section is thin-walled and behaves elastically.
- $Q$ and $I$ are referenced to the same neutral axis.
- The wall thickness is small enough that $\tau = q/t$ is a useful average through the wall.
- The calculation is a local open-section estimate. Closed-cell shear flow, shear-center offsets, torsion, multicell compatibility, fastener load transfer, and local buckling require additional analysis.

## References

Bruhn, _Analysis and Design of Flight Vehicle Structures_; Megson, _Aircraft Structures for Engineering Students_; NASA NTRS, [_Structural Analysis of Multi-Web Wing Structures_](https://ntrs.nasa.gov/api/citations/19750016646/downloads/19750016646.pdf), which uses shear-flow equilibrium in thin wing webs and covers the same sign-sensitive line-load convention used in airframe structures.
