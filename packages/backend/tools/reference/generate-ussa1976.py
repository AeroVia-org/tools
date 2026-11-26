#!/usr/bin/env python3
"""Generate bulk lookup data from neutral-species diffusion from US Standard Atmosphere 1976.

No downloaded implementation or third-party dependencies. Equations/constants:
NASA-TM-X-74335, pp. 1-6, 8-15, tables 2a, 3, 6, 7, 9; eqs. 7, 8,
17, 25-32, 35-40. All lengths in m, temperatures K, number densities m^-3.
Run with --verify to check step-halving and interpolation against integration.
"""
import argparse
import bisect
import json
import math
from pathlib import Path

RSTAR, NA, K_B, M0 = 8314.32, 6.022169e26, 1.380622e-23, 28.9644
R0, G0 = 6356766.0, 9.80665
MASSES = (28.0134, 15.9994, 31.9988, 39.948, 4.0026, 1.00797)
BASE = (1.129794e20, 8.6e16, 3.030898e19, 1.3514e18, 7.58173e14)
ALPHA = (0, 0, 0, 0, -0.40)
A = (0, 6.986e20, 4.863e20, 4.487e20, 1.700e21)
B = (0, .750, .750, .870, .691)
Q = (0, -5.809644e-13, 1.366212e-13, 9.434079e-14, -2.457369e-13)
U = (0, 56903.11, 86000, 86000, 86000)
W = (0, 2.706240e-14, 8.333333e-14, 8.333333e-14, 6.666667e-13)
# Include every change of formula; hydrogen is defined only at/above 150 km.
BREAKS = (86000, 91000, 95000, 97000, 100000, 110000, 115000, 120000, 150000, 500000, 1000000)


def temperature(z):
    if z <= 91000:
        return 186.8673, 0.0
    if z < 110000:
        x = (z - 91000) / 19942.9
        y = math.sqrt(1 - x*x)
        return 263.1905 - 76.3232*y, 76.3232*x/(19942.9*y)
    if z <= 120000:
        return 240 + .012*(z - 110000), .012
    b = (R0 + 120000)/(R0 + z)
    v = 640*math.exp(-1.875e-5*(z - 120000)*b)
    return 1000-v, 1.875e-5*b*b*v


def gravity(z):
    return G0*(R0/(R0+z))**2


def derivative(z, logs):
    t, dt = temperature(z)
    g = gravity(z)
    k = 120.0 if z < 95000 else (120*math.exp(1-4e8/(4e8-(z-95000)**2)) if z < 115000 else 0)
    n = [math.exp(x) for x in logs]
    result = []
    for i in range(5):
        if i == 0:
            f = (M0 if z < 100000 else MASSES[0])*g/(RSTAR*t)
        else:
            if k:
                background = 1 if i < 3 else 3
                total = sum(n[:background])
                m = M0 if z < 100000 else sum(n[j]*MASSES[j] for j in range(background))/total
                d = A[i]*(t/273.15)**B[i]/total
                mass = (d*MASSES[i]+k*m)/(d+k)
                thermal = ALPHA[i]*dt/t*d/(d+k)
            else:
                mass, thermal = MASSES[i], ALPHA[i]*dt/t
            x = z-U[i]
            flux = Q[i]*x*x*math.exp(-W[i]*x**3)
            if i == 1 and z < 97000:
                x = 97000-z
                flux += -3.416248e-12*x*x*math.exp(-5.008765e-13*x**3)
            f = mass*g/(RSTAR*t) + thermal + flux
        result.append(-dt/t-f)
    return result


def rk4(z, values, step, fn):
    # Endpoint derivatives use the interval interior at formula discontinuities.
    k1 = fn(math.nextafter(z, z+step), values)
    k2 = fn(z+step/2, [v+step*k/2 for v,k in zip(values,k1)])
    k3 = fn(z+step/2, [v+step*k/2 for v,k in zip(values,k2)])
    k4 = fn(math.nextafter(z+step, z), [v+step*k for v,k in zip(values,k3)])
    return [v+step*(a+2*b+2*c+d)/6 for v,a,b,c,d in zip(values,k1,k2,k3,k4)]


def integrate(step):
    assert all((z-86000) % step == 0 for z in BREAKS)
    logs = [math.log(x) for x in BASE]
    data = {86000: logs[:]}
    for z in range(86000, 1000000, step):
        logs = rk4(z, logs, step, derivative)
        if z + step == 110000:
            # Eq.35 explicitly includes T7/T. Rounded ellipse coefficients
            # leave a 0.000273 K jump here; the corresponding density jump
            # cannot be captured by integrating the ordinary derivative.
            jump = math.log(temperature(math.nextafter(110000, 0))[0] / temperature(110000)[0])
            logs = [v + jump for v in logs]
        data[z+step] = logs[:]

    def hydrogen(z, values):
        # Eq. 39 differentiated: dn/dz = -a(z)n - phi/D below 500 km.
        t, dt = temperature(z)
        zlo = int((z-86000)//step)*step+86000
        zlo = min(1000000-step, max(86000,zlo))
        f = (z-zlo)/step
        total = sum(math.exp(a+(b-a)*f) for a,b in zip(data[zlo],data[zlo+step]))
        d = 3.305e21*math.sqrt(t/273.15)/total
        return [-((1-.25)*dt/t+MASSES[5]*gravity(z)/(RSTAR*t))*values[0] - (7.2e11/d if z < 500000 else 0)]

    data[500000].append(math.log(8e10))
    h = [8e10]
    for z in range(500000, 150000, -step):
        h = rk4(z, h, -step, hydrogen)
        data[z-step].append(math.log(h[0]))
    h = [8e10]
    for z in range(500000, 1000000, step):
        h = rk4(z, h, step, hydrogen)
        data[z+step].append(math.log(h[0]))
    for z in range(86000,150000,step):
        data[z].append(None)
    return data


def knots():
    return list(range(86000,150000,250))+list(range(150000,1000001,1000))


def interpolate_bulk(data, z):
    heights = knots()
    i = min(len(heights)-2, max(0,bisect.bisect_right(heights,z)-1))
    a,b = heights[i:i+2]
    f = (z-a)/(b-a)
    return tuple(math.exp(math.log(x)+(math.log(y)-math.log(x))*f)
                 for x,y in zip(properties(a,data[a]),properties(b,data[b])))


def properties(z, logs):
    n = [0 if x is None else math.exp(x) for x in logs]
    t = temperature(z)[0]
    return (K_B*t*sum(n), sum(x*m for x,m in zip(n,MASSES))/NA)


def verify():
    # Ten-meter RK4 integration and step halving. Interpolation checks at every
    # 10-meter point, including knots and all change-of-formula boundaries.
    coarse, fine = integrate(20), integrate(10)
    species_error, integration_error, interpolation_error = 0, [0,0], [0,0]
    for z, logs in fine.items():
        exact = properties(z,logs)
        approx = interpolate_bulk(fine,z)
        for i in range(2):
            interpolation_error[i] = max(interpolation_error[i],abs(approx[i]/exact[i]-1))
        if z in coarse:
            for a,b in zip(logs,coarse[z]):
                if a is not None:
                    species_error = max(species_error,abs(math.expm1(a-b)))
            other = properties(z,coarse[z])
            for i in range(2):
                integration_error[i] = max(integration_error[i],abs(other[i]/exact[i]-1))
    # Primary Table VIII, pp.211,214,215 (PDF pp.226,229,230), four
    # significant figures; compare all six species independently of bulk sums.
    examples = {
        150000: (3.124e16, 1.780e16, 2.750e15, 5.000e13, 2.106e13, 3.767e11),
        500000: (2.592e11, 1.836e13, 4.607e9, 3.445e6, 3.215e12, 8.000e10),
        1000000: (4.626e5, 9.562e9, 1.251e3, 2.188e-2, 4.850e11, 4.967e10),
    }
    primary_species_error = max(abs(math.exp(a)/b-1)
                                for z, ns in examples.items()
                                for a,b in zip(fine[z],ns))
    assert primary_species_error < 5e-4, primary_species_error
    print(json.dumps(dict(max_relative_primary_printed_species=primary_species_error,
                         max_relative_step_halving_species=species_error,
                         max_relative_step_halving_pressure_density=integration_error,
                         max_relative_interpolation_pressure_density=interpolation_error),indent=2))
    assert species_error < 1e-7
    assert max(integration_error) < 1e-7
    assert max(interpolation_error) < 2e-4
    for z in (86000,100000,150000,500000,1000000):
        print(z, temperature(z)[0],properties(z,fine[z]),[0 if x is None else math.exp(x) for x in fine[z]])
    return fine


def main():
    p=argparse.ArgumentParser()
    p.add_argument('--verify',action='store_true')
    p.add_argument('--check',action='store_true',help='Check committed data without writing')
    args=p.parse_args()
    data=verify() if args.verify else integrate(10)
    rows=[[z]+[float(format(math.log(x),'.12g')) for x in properties(z,data[z])] for z in knots()]
    # Keep logarithms to avoid runtime underflow and expensive integrations.
    content='// Generated by reference/generate-ussa1976.py; see reference/README.md.\n// [geometric meters, ln(pressure Pa), ln(density kg/m^3)]\n// prettier-ignore\nexport const USSA1976_LOG_BULK: readonly (readonly number[])[] = '+json.dumps(rows,separators=(',',':'))+';\n'
    path=Path(__file__).parents[1]/'logic'/'ussa1976-data.ts'
    if args.check:
        assert path.read_text()==content, 'Regenerate ussa1976-data.ts'
    else:
        path.write_text(content)

if __name__=='__main__':
    main()
