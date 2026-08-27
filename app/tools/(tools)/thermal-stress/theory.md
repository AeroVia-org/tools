Thermal stress appears when a structure cannot freely take the strain caused by a temperature change. For a uniform, isotropic member, the free thermal strain is

$$
\epsilon_T = \alpha\Delta T
$$

If the member is free to move, this strain changes length and creates no axial stress. If the member is restrained, the prevented part of the thermal strain is converted into elastic mechanical strain. This tool uses a scalar constraint factor $C$ from 0 to 1:

$$
\epsilon_{prevented} = C\alpha\Delta T
$$

Hooke's law then gives the restrained thermal stress magnitude:

$$
|\sigma_T| = E|\epsilon_{prevented}| = E|C\alpha\Delta T|
$$

The reaction force across the section is

$$
|F_T| = |\sigma_T|A
$$

For positive thermal expansion coefficient, heating a fully restrained member creates compression because the member wants to expand into its supports. Cooling creates tension because the member wants to contract away from the supports. Partial restraint is a preliminary sizing approximation for joint compliance, support flexibility, or an intentionally relieved thermal path; detailed flight structures normally need a compatibility or finite-element model.

Sources: Roark's _Formulas for Stress and Strain_; Gere and Goodno, _Mechanics of Materials_; NIST OOF2 thermal-expansion coupling reference.
