Flat-plate skin friction is often estimated from Reynolds number. This tool blends laminar and turbulent correlations:

$$
C_{f,\mathrm{lam}} = \frac{1.328}{\sqrt{Re}}, \quad
C_{f,\mathrm{turb}} = \frac{0.074}{Re^{1/5}}
$$

The selected turbulent fraction linearly blends the two coefficients. Skin-friction drag is then:

$$
D_f = q S_{\mathrm{wet}} C_f
$$

and the equivalent reference-area drag coefficient is $C_{D,f} = C_f S_{\mathrm{wet}}/S_{\mathrm{ref}}$.

Sources: Schlichting, _Boundary-Layer Theory_; USAF Stability and Control DATCOM.
