Production cost separates non-recurring fixed cost from recurring cost. Fixed tooling and engineering costs are paid
once and then amortized across the number of delivered products:

$$
C_{\mathrm{fixed/unit}} = \frac{C_{\mathrm{tooling}} + C_{\mathrm{engineering}}}{N}
$$

Recurring cost includes material, labor, scrap allowance, and batch setup. Scrap increases the effective build quantity:

$$
N_{\mathrm{build}} = \frac{N}{1 - s}
$$

where \(s\) is the scrap fraction. Labor uses a Wright learning-curve model. If the learning rate is \(LR\), the labor
cost for unit \(n\) scales as

$$
C_n = C_1 n^b
$$

with

$$
b = \frac{\log(LR)}{\log(2)}
$$

An 85% learning rate means the labor cost of the doubled cumulative quantity is 85% of the earlier value. A 100%
learning rate disables the learning effect and keeps labor cost constant per unit.

The tool reports average unit cost, recurring unit cost, fixed-cost amortization, break-even quantity at the target sale
price, and gross margin:

$$
\mathrm{margin} = \frac{\mathrm{revenue} - C_{\mathrm{total}}}{\mathrm{revenue}}
$$

Use this for early trade studies and production-planning intuition. It does not replace supplier quotes, detailed
routing, inspection plans, capital depreciation, inventory cost, taxes, warranty reserve, currency effects, or schedule
risk analysis.

Sources: NASA Cost Estimating Handbook, fixed/recurring cost separation and cost estimating relationships; Wright,
"Factors Affecting the Cost of Airplanes", 1936, learning-curve production cost model.
