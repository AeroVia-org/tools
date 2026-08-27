This tool estimates the Shannon-Hartley capacity limit for an ideal noisy channel. It gives the theoretical ceiling for
reliable information rate before implementation losses, coding gaps, propagation impairments, interference, and hardware
constraints are considered.

## Assumptions

- The channel is additive white Gaussian noise (AWGN).
- Bandwidth is the occupied channel bandwidth.
- SNR is the received signal-to-noise power ratio across that bandwidth.
- Capacity is an upper bound, not a guaranteed modem throughput.
- Coding, modulation, synchronization, fading margin, adjacent-channel interference, and protocol overhead are not
  included.

## Equations

The Shannon-Hartley theorem gives:

$$
C = B\log_2\left(1 + \frac{S}{N}\right)
$$

where `C` is capacity in bits per second, `B` is bandwidth in hertz, and `S/N` is the linear signal-to-noise ratio.

The spectral efficiency at the limit is:

$$
\eta = \frac{C}{B} = \log_2\left(1 + \frac{S}{N}\right)
$$

The corresponding energy-per-bit relationship is:

$$
\frac{E_b}{N_0} = \frac{S/N}{\eta}
$$

## Interpretation

Capacity grows linearly with bandwidth but only logarithmically with SNR. Doubling bandwidth doubles the theoretical
capacity for the same SNR, while large SNR improvements are needed to keep increasing bits per second per hertz.

## Limitations

Real aerospace links operate below this limit. Practical margins must account for coding loss, modulation constraints,
antenna pointing, atmospheric and rain attenuation, Doppler, oscillator phase noise, implementation loss, interference,
regulatory bandwidth limits, and required availability.

## Reference

- C. E. Shannon, "A Mathematical Theory of Communication," Bell System Technical Journal, 1948.
