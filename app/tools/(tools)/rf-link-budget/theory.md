An RF link budget tracks signal power from transmitter output to receiver input. It combines antenna gains, propagation loss, receiver noise, and required carrier-to-noise ratio into a single margin.

## Free-Space Loss

The free-space path loss is the spreading loss for an ideal line-of-sight path:

$$
FSPL = 20\log_{10}\left(\frac{4\pi R}{\lambda}\right), \quad \lambda = \frac{c}{f}
$$

where $R$ is path distance and $\lambda$ is wavelength.

## Received Power

Using dB arithmetic:

$$
EIRP = P_t + G_t, \quad P_r = EIRP + G_r - FSPL - L
$$

where:

- `Pt` is transmit power in dBm
- `Gt` and `Gr` are transmit and receive antenna gains in dBi
- `L` is additional implementation, pointing, polarization, atmospheric, or cable loss in dB

## Noise and C/N

Thermal noise power is:

$$
N = kTB
$$

The tool converts this to dBm and adds receiver noise figure:

$$
N_{\mathrm{dBm}} = 10\log_{10}(kTB) + 30 + NF, \quad C/N = P_r - N_{\mathrm{dBm}}, \quad \mathrm{margin} = C/N - (C/N)_{\mathrm{required}}
$$

It also reports the Shannon-Hartley upper-bound capacity:

$$
C = B\log_2(1 + S/N)
$$

## Assumptions and Limits

This is a one-way clear-air budget. It does not model rain fade, atmospheric absorption, scintillation, Doppler tracking loss, coding gain, adjacent-channel interference, antenna temperature variation, or time-varying pointing. Add those effects as explicit system losses or use a more detailed mission communications model.
