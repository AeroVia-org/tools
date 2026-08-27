Bit error rate links received energy per bit to expected digital link reliability. Coherent BPSK and QPSK in additive white Gaussian noise are standard reference cases for communication-system design.

## Governing Equations

For coherent BPSK in AWGN:

$$
P_b = \frac{1}{2}\operatorname{erfc}\left(\sqrt{\frac{E_b}{N_0}}\right)
$$

Coherent Gray-coded QPSK has the same bit error probability as BPSK for the same Eb/N0. The QPSK symbol error estimate is:

$$
P_s = 1 - (1 - P_b)^2
$$

Eb/N0 in dB is converted to a linear ratio with:

$$
\left(\frac{E_b}{N_0}\right)_\text{linear} = 10^{(E_b/N_0)_\text{dB}/10}
$$

## Assumptions

- Coherent detection.
- Additive white Gaussian noise.
- No fading, phase noise, synchronization error, adjacent-channel interference, coding, or implementation loss.
- QPSK uses Gray coding.

## Limitations

This tool is a clean reference calculator, not a full link simulator. Real spacecraft and aircraft links need coding gain, interleaving, Doppler, oscillator phase noise, filtering, bandwidth, fading, polarization, antenna pointing, and receiver implementation losses.
