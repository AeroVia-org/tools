import type { BaseTool, ToolAuthorId, ToolManifest } from "./types";

import { unitConverterTools } from "./logic/unit-converter";
import { astronomicalUnitConverterTools } from "./logic/astronomical-unit-converter";
import { coordinateSystemConverterTools } from "./logic/coordinate-system-converter";
import { scientificCalculatorTools } from "./logic/scientific-calculator";
import { costAnalysisTools } from "./logic/cost-analysis";
import { isaCalculatorTools } from "./logic/isa-atmosphere";
import { aircraftWeightCalculatorTools } from "./logic/aircraft-weight-sizing";
import { aircraftPerformanceBasicsTools } from "./logic/aircraft-performance-basics";
import { dynamicPressureCalculatorTools } from "./logic/dynamic-pressure";
import { rangeEnduranceAnalysisTools } from "./logic/range-endurance-analysis";
import { climbDescentPerformanceTools } from "./logic/climb-descent-performance";
import { performanceEnvelopesTools } from "./logic/performance-envelopes";
import { takeoffLandingDistanceTools } from "./logic/takeoff-landing-distance";
import { pitotStaticAirspeedTools } from "./logic/pitot-static-airspeed";
import { e6bFlightComputerTools } from "./logic/e6b-flight-computer";
import { machCalculatorTools } from "./logic/mach-number";
import { reynoldsCalculatorTools } from "./logic/reynolds-number";
import { normalShockTools } from "./logic/normal-shock";
import { isentropicFlowTools } from "./logic/isentropic-flow";
import { liftDragCalculatorTools } from "./logic/lift-drag";
import { dragPolarEstimatorTools } from "./logic/drag-polar-estimator";
import { skinFrictionEstimatorTools } from "./logic/skin-friction-estimator";
import { stagnationTemperatureCalculatorTools } from "./logic/stagnation-temperature";
import { sphereFlowCalculatorTools } from "./logic/sphere-flow";
import { obliqueShockTools } from "./logic/oblique-shock";
import { prandtlMeyerExpansionTools } from "./logic/prandtl-meyer-expansion";
import { airfoilGeneratorNacaTools } from "./logic/airfoil-generator-naca";
import { rocketEquationTools } from "./logic/rocket-equation";
import { propellantMassFractionTools } from "./logic/propellant-mass-fraction";
import { twrCalculatorTools } from "./logic/thrust-to-weight-ratio";
import { specificImpulseConverterTools } from "./logic/specific-impulse-converter";
import { propellerPerformanceEstimatorTools } from "./logic/propeller-performance-estimator";
import { nozzleDesignCdTools } from "./logic/nozzle-design-cd";
import { braytonCycleAnalyzerTools } from "./logic/brayton-cycle-analyzer";
import { electricPropulsionSizingTools } from "./logic/electric-propulsion-sizing";
import { thrustSpecificFuelConsumptionTools } from "./logic/thrust-specific-fuel-consumption";
import { orbitalCalculatorTools } from "./logic/circular-orbit";
import { visVivaCalculatorTools } from "./logic/vis-viva-equation";
import { hohmannTransferTools } from "./logic/hohmann-transfer";
import { deltaVBudgetTools } from "./logic/delta-v-budget";
import { hyperbolicTrajectoryCalculatorTools } from "./logic/hyperbolic-trajectory";
import { orbitalElementsCalculatorTools } from "./logic/orbital-elements";
import { biEllipticTransferTools } from "./logic/bi-elliptic-transfer";
import { sphereOfInfluenceCalculatorTools } from "./logic/sphere-of-influence";
import { hillSphereCalculatorTools } from "./logic/hill-sphere";
import { reentryHeatingCorridorTools } from "./logic/reentry-heating-corridor";
import { radarRangeTools } from "./logic/radar-range";
import { rfLinkBudgetTools } from "./logic/rf-link-budget";
import { coordinatedTurnCalculatorTools } from "./logic/coordinated-turn";
import { freeSpacePathLossTools } from "./logic/free-space-path-loss";
import { antennaGainCalculatorTools } from "./logic/antenna-gain";
import { antennaArrayCalculatorTools } from "./logic/antenna-array";
import { shannonCapacityCalculatorTools } from "./logic/shannon-capacity";
import { dopplerShiftCalculatorTools } from "./logic/doppler-shift";
import { noiseFigureCalculatorTools } from "./logic/noise-figure";
import { polarizationLossCalculatorTools } from "./logic/polarization-loss";
import { planeChangeOptimizerTools } from "./logic/plane-change-optimizer";
import { keplersEquationSolverTools } from "./logic/keplers-equation-solver";
import { raanDriftCalculatorTools } from "./logic/raan-drift";
import { sunSynchronousOrbitDesignerTools } from "./logic/sun-synchronous-orbit-designer";
import { columnBucklingCalculatorTools } from "./logic/column-buckling";
import { safetyFactorCalculatorTools } from "./logic/safety-factor-margin";
import { pressureVesselStressTools } from "./logic/pressure-vessel-stress";
import { naturalFrequencyCalculatorTools } from "./logic/natural-frequency";
import { beamBendingDeflectionTools } from "./logic/beam-bending-deflection";
import { torsionCalculatorTools } from "./logic/torsion";
import { fastenerShearBearingTools } from "./logic/fastener-shear-bearing";
import { stressConcentrationFactorTools } from "./logic/stress-concentration-factor";
import { fatigueLifeEstimatorTools } from "./logic/fatigue-life-estimator";
import { modulationIndexCalculatorTools } from "./logic/modulation-index";
import { bitErrorRateCalculatorTools } from "./logic/bit-error-rate";
import { groundSampleDistanceCalculatorTools } from "./logic/ground-sample-distance";
import { atmosphericAttenuationTools } from "./logic/atmospheric-attenuation";
import { payloadMassBudgetTools } from "./logic/payload-mass-budget";
import { powerEnergyBudgetTools } from "./logic/power-energy-budget";
import { eclipseDurationCalculatorTools } from "./logic/eclipse-duration";
import { thermalRadiationBalanceTools } from "./logic/thermal-radiation-balance";
import { droneFlightTimeEstimatorTools } from "./logic/drone-flight-time-estimator";
import { batterySizingUavTools } from "./logic/battery-sizing-uav";
import { surveyGridMappingPlannerTools } from "./logic/survey-grid-mapping-planner";
import { fieldOfViewCalculatorTools } from "./logic/field-of-view";
import { pixelScaleSamplingTools } from "./logic/pixel-scale-sampling";
import { geodesicDistanceBearingsTools } from "./logic/geodesic-distance-bearings";
import { windComponentsCalculatorTools } from "./logic/wind-components";
import { aircraftTrackingCalculatorTools } from "./logic/aircraft-tracking-rate";
import { satelliteStreakCalculatorTools } from "./logic/satellite-streak";
import { telescopeFocalLengthCalculatorTools } from "./logic/telescope-focal-length";
import { wingLoadingStallSpeedTools } from "./logic/wing-loading-stall-speed";
import { finiteWingLiftSlopeTools } from "./logic/finite-wing-lift-slope";
import { boundaryLayerThicknessTools } from "./logic/boundary-layer-thickness";
import { prandtlGlauertCorrectionTools } from "./logic/prandtl-glauert-correction";
import { aircraftGlideRangeTools } from "./logic/aircraft-glide-range";
import { serviceCeilingEstimatorTools } from "./logic/service-ceiling-estimator";
import { actuatorDiskHoverTools } from "./logic/actuator-disk-hover";
import { rocketBurnTimeTools } from "./logic/rocket-burn-time";
import { turbopumpPowerEstimatorTools } from "./logic/turbopump-power-estimator";
import { effectiveExhaustVelocityTools } from "./logic/effective-exhaust-velocity";
import { compressorTipSpeedTools } from "./logic/compressor-tip-speed";
import { launchAzimuthCalculatorTools } from "./logic/launch-azimuth";
import { phasingManeuverCalculatorTools } from "./logic/phasing-maneuver";
import { groundTrackRepeatCycleTools } from "./logic/ground-track-repeat-cycle";
import { orbitalDragDecayEstimatorTools } from "./logic/orbital-drag-decay-estimator";
import { c3EnergyCalculatorTools } from "./logic/c3-energy";
import { thermalStressCalculatorTools } from "./logic/thermal-stress";
import { vonMisesStressCalculatorTools } from "./logic/von-mises-stress";
import { plateBucklingCalculatorTools } from "./logic/plate-buckling";
import { shearFlowCalculatorTools } from "./logic/shear-flow";
import { rivetGroupLoadDistributionTools } from "./logic/rivet-group-load-distribution";
import { materialIndexExplorerTools } from "./logic/material-index-explorer";
import { secondOrderResponseCalculatorTools } from "./logic/second-order-response";
import { staticMarginCalculatorTools } from "./logic/static-margin";
import { reactionWheelSizingTools } from "./logic/reaction-wheel-sizing";
import { diffractionResolutionCalculatorTools } from "./logic/diffraction-resolution";

// Canonical references for code-defined tool authors.
export const TOOL_AUTHOR_IDS = {
  ELIOT_GEVERS: "ss7akccnt3fr227zrvk5vae5ks7kqrah" as ToolAuthorId,
} as const;

// ---------------------------------------------------------
// Tool Catalog
// ---------------------------------------------------------

export const TOOL_CATALOG: BaseTool[] = [
  // General Utilities
  {
    isVisible: true,
    key: "unit-converter",
    title: "Unit Converter",
    description: "Convert between common units frequently used in aerospace engineering calculations.",
    category: "General Utilities",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "astronomical-unit-converter",
    title: "Astronomical Unit Converter",
    description: "Convert between AU, km, m, light-years, parsecs, and lunar distance.",
    category: "General Utilities",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "coordinate-system-converter",
    title: "Coordinate System Converter",
    description: "Convert between WGS84 geodetic, ECEF, UTM, and MGRS coordinates.",
    category: "General Utilities",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "scientific-calculator",
    title: "Scientific Calculator",
    description: "Advanced scientific calculator powered by Desmos.",
    category: "General Utilities",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "cost-analysis",
    title: "Cost Analysis",
    description:
      "Calculate costs vs quantities, tool costs vs production amounts, and economic analysis for aerospace projects.",
    category: "General Utilities",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Atmospheric & Flight
  {
    isVisible: true,
    key: "isa-atmosphere",
    title: "ISA Atmosphere",
    description: "Calculate atmospheric properties (altitude, pressure, temp, density) using the ISA model.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "aircraft-weight-sizing",
    title: "Aircraft Weight Sizing",
    description:
      "Calculate aircraft weight breakdown, fuel fractions, payload capacity, weight fraction relationships, and wing loading (W/S).",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "aircraft-performance-basics",
    title: "Aircraft Performance Basics",
    description:
      "Calculate maximum lift-to-drag ratio, optimal velocities for range and endurance, and basic aerodynamic performance characteristics.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "dynamic-pressure",
    title: "Dynamic Pressure",
    description: "Calculate q-bar and sea-level equivalent airspeed from velocity and air density.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "climb-descent-performance",
    title: "Climb & Descent Performance",
    description:
      "Analyze climb rates, angles, time to climb, service ceiling, descent planning, and glide performance characteristics.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "performance-envelopes",
    title: "Performance Envelopes",
    description:
      "Generate V-n diagrams, flight envelopes, gust load factors, maneuver limits, and performance boundary analysis.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "range-endurance-analysis",
    title: "Range & Endurance Analysis",
    description:
      "Calculate aircraft range and endurance using Breguet equations, optimal cruise conditions, and fuel flow analysis.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "takeoff-landing-distance",
    title: "Takeoff & Landing Distance",
    description: "Compute balanced field length and runway distance requirements.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "pitot-static-airspeed",
    title: "Pitot-Static Airspeed",
    description: "Calculate incompressible airspeed from pitot-static differential pressure and density.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "coordinated-turn",
    title: "Coordinated Turn",
    description: "Turn radius, bank angle, and load factor for specified speed and rate.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "e6b-flight-computer",
    title: "E6B Flight Computer",
    description: "Digital E6B: wind correction, TAS, density altitude, and more.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "wing-loading-stall-speed",
    title: "Wing Loading & Stall Speed",
    description:
      "Size wing loading and stall speed from aircraft mass, wing area, density, and maximum lift coefficient.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "aircraft-glide-range",
    title: "Aircraft Glide Range",
    description:
      "Estimate still-air glide range, glide time, and sink rate from altitude, speed, and lift-to-drag ratio.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "service-ceiling-estimator",
    title: "Service Ceiling Estimator",
    description: "Estimate service ceiling from sea-level climb rate and climb-rate lapse with altitude.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "static-margin",
    title: "Static Margin",
    description:
      "Calculate aircraft or rocket static margin from center of gravity, neutral point, and reference chord/diameter.",
    category: "Atmospheric & Flight",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Aerodynamics
  {
    isVisible: true,
    key: "mach-number",
    title: "Mach Number",
    description: "Calculate Mach number and local speed of sound based on airspeed and altitude.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "reynolds-number",
    title: "Reynolds Number",
    description: "Determine the Reynolds number for various fluid flow scenarios and conditions.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "normal-shock",
    title: "Normal Shock",
    description: "Calculate property changes across a normal shock wave in supersonic flow conditions.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "isentropic-flow",
    title: "Isentropic Flow",
    description: "Calculate pressure, temperature, and density ratios across an isentropic flow.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "lift-drag",
    title: "Lift & Drag",
    description:
      "Calculate lift and drag forces, coefficients, stall speed estimation, and basic aerodynamic performance.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "oblique-shock",
    title: "Oblique Shock",
    description: "Calculate properties across oblique shock waves based on upstream conditions.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "airfoil-data-tool",
    title: "Airfoil Data Tool",
    description: "Explore properties and performance data for standard airfoil shapes (e.g., NACA series).",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "prandtl-meyer-expansion",
    title: "Prandtl-Meyer Expansion",
    description: "Determine flow turning and property changes through an expansion fan.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "drag-polar-estimator",
    title: "Drag Polar Estimator",
    description: "Estimate CD0, induced drag factor, and target drag from two parabolic drag-polar points.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "skin-friction-estimator",
    title: "Skin Friction Estimator",
    description: "Estimate flat-plate laminar/turbulent skin-friction coefficient and drag.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "stagnation-temperature",
    title: "Stagnation Temperature",
    description: "Calculate compressible-flow stagnation temperature and total-to-static ratios from Mach number.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "airfoil-generator-naca",
    title: "Airfoil Generator (NACA)",
    description: "Generate NACA 4/5-digit coordinates and basic aerodynamic metrics.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "sphere-flow",
    title: "Sphere Flow",
    description:
      "Calculate drag coefficient, pressure distribution, and flow characteristics around a sphere for various Reynolds numbers.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "finite-wing-lift-slope",
    title: "Finite Wing Lift Slope",
    description: "Estimate 3D wing lift-curve slope from 2D airfoil slope, aspect ratio, and span efficiency.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "boundary-layer-thickness",
    title: "Boundary Layer Thickness",
    description: "Estimate laminar and turbulent flat-plate boundary-layer thickness and skin-friction coefficients.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "prandtl-glauert-correction",
    title: "Prandtl-Glauert Correction",
    description: "Apply the subsonic Prandtl-Glauert compressibility correction to lift or pressure coefficients.",
    category: "Aerodynamics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Propulsion
  {
    isVisible: true,
    key: "rocket-equation",
    title: "Rocket Equation",
    description: "Estimate rocket delta-v performance using the Tsiolkovsky rocket equation.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "propellant-mass-fraction",
    title: "Propellant Mass Fraction",
    description: "Calculate propellant mass fraction based on initial and final masses.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "thrust-to-weight-ratio",
    title: "Thrust-to-Weight Ratio",
    description: "Calculate thrust-to-weight ratio for aircraft or rockets.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "specific-impulse-converter",
    title: "Specific Impulse Converter",
    description: "Convert specific impulse values between seconds and velocity units.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "propeller-performance-estimator",
    title: "Propeller Performance Estimator",
    description: "Calculate propeller advance ratio, thrust coefficient, power coefficient, and efficiency.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "nozzle-design-cd",
    title: "Nozzle Design (C-D)",
    description: "Calculate ideal converging-diverging nozzle area ratio, mass flow, thrust, and Isp.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "brayton-cycle-analyzer",
    title: "Brayton Cycle Analyzer",
    description: "Analyze ideal Brayton cycle temperatures, work, thermal efficiency, and back-work ratio.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "rocket-engine-performance-cea",
    title: "Rocket Engine Performance (CEA)",
    description: "Estimate chamber/exit conditions and Isp via propellant thermochemistry.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "electric-propulsion-sizing",
    title: "Electric Propulsion Sizing",
    description: "Estimate electric-thruster thrust, mass flow, total impulse, and propellant from power and Isp.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "thrust-specific-fuel-consumption",
    title: "Thrust-Specific Fuel Consumption",
    description: "Calculate TSFC from fuel mass flow and thrust in SI and customary units.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "mixture-ratio-optimizer",
    title: "Mixture Ratio Optimizer",
    description: "Optimize O/F for target performance or constraints.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "actuator-disk-hover",
    title: "Actuator Disk Hover",
    description: "Estimate induced velocity, ideal hover power, and disk loading from momentum theory.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "rocket-burn-time",
    title: "Rocket Burn Time",
    description: "Calculate propellant mass flow, burn time, and total impulse from thrust, Isp, and propellant mass.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "turbopump-power-estimator",
    title: "Turbopump Power Estimator",
    description:
      "Estimate hydraulic and shaft power for a pump from mass flow, pressure rise, density, and efficiency.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "effective-exhaust-velocity",
    title: "Effective Exhaust Velocity",
    description: "Convert rocket specific impulse into effective exhaust velocity, mass flow, and thrust power.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "compressor-tip-speed",
    title: "Compressor Tip Speed",
    description: "Calculate rotor tip speed, corrected speed, and tip Mach number for compressor preliminary checks.",
    category: "Propulsion",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Orbital Mechanics
  {
    isVisible: true,
    key: "circular-orbit",
    title: "Circular Orbit",
    description:
      "Calculate circular-orbit period, velocity, escape speed, and mean motion around common or custom bodies.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "vis-viva-equation",
    title: "Vis-Viva Equation",
    description:
      "Calculate orbital velocity and specific energy from radius, semi-major axis, and gravitational parameter.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "hohmann-transfer",
    title: "Hohmann Transfer",
    description: "Calculate the required delta-v for efficient Hohmann transfer orbital maneuvers.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "bi-elliptic-transfer",
    title: "Bi-Elliptic Transfer",
    description: "Evaluate three-impulse bi-elliptic transfer delta-v, time of flight, and Hohmann comparison.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "sphere-of-influence",
    title: "Sphere of Influence",
    description: "Calculate Laplace sphere-of-influence radius for patched-conic mission design.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "hill-sphere",
    title: "Hill Sphere",
    description: "Calculate Hill radius and rough stable satellite orbit limits from orbit and mass ratio.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "delta-v-budget",
    title: "Delta-V Budget",
    description: "Input delta-v values for mission phases to calculate total requirements.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "satellite-pass-planner",
    title: "Satellite Pass Planner",
    description: "Calculate satellite pass times, visibility windows, and ground tracks for any location.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "launch-window-planner",
    title: "Launch Window Planner",
    description: "Phase angle, lighting, and geometry constraints for mission departure windows.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "porkchop-plotter",
    title: "Porkchop Plotter",
    description: "Visualize launch/arrival date trade-offs and delta-v for interplanetary transfers.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "lambert-solver",
    title: "Lambert Solver",
    description: "Two-point boundary value transfer solution between orbits.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "ground-track-visualizer",
    title: "Ground Track Visualizer",
    description: "Plot sub-satellite tracks and repeat cycles on maps.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "sun-synchronous-orbit-designer",
    title: "Sun-Synchronous Orbit Designer",
    description: "Design the J2-driven inclination needed for a sun-synchronous low Earth orbit.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "raan-drift",
    title: "RAAN Drift",
    description: "Compute nodal precession due to J2 for sun-synchronous and other LEO orbits.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "plane-change-optimizer",
    title: "Plane Change Optimizer",
    description: "Minimize delta-v for inclination/RAAN changes and combined maneuvers.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "reentry-heating-corridor",
    title: "Reentry Heating & Corridor",
    description: "Estimate stagnation-point reentry convective heating with the Sutton-Graves correlation.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "aerobraking-planner",
    title: "Aerobraking Planner",
    description: "Periapsis targeting and pass-by-pass delta-v savings for aerobraking campaigns.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "orbital-elements",
    title: "Orbital Elements",
    description:
      "Convert inertial position and velocity vectors into classical orbital elements and classify orbit geometry.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "keplers-equation-solver",
    title: "Kepler's Equation Solver",
    description: "Solve Kepler's equation for elliptical orbits and convert between mean, eccentric, and true anomaly.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "hyperbolic-trajectory",
    title: "Hyperbolic Trajectory",
    description: "Analyze hyperbolic orbits, escape trajectories, and flyby missions with hyperbolic excess velocity.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "orbital-maneuver-planner",
    title: "Orbital Maneuver Planner",
    description:
      "Plan complex orbital maneuvers including bi-elliptic transfers, plane changes, and multi-burn optimization.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "orbit-propagation-tool",
    title: "Orbit Propagation Tool",
    description: "Predict orbital position over time using Keplerian and SGP4 propagation methods.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "launch-azimuth",
    title: "Launch Azimuth",
    description: "Estimate inertial launch azimuth needed to reach a target inclination from a launch latitude.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "phasing-maneuver",
    title: "Phasing Maneuver",
    description: "Estimate a one-revolution phasing orbit and two-burn delta-v for circular-orbit rendezvous timing.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "ground-track-repeat-cycle",
    title: "Ground Track Repeat Cycle",
    description: "Estimate orbit count and longitude shift for a repeating ground-track cycle.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "orbital-drag-decay-estimator",
    title: "Orbital Drag Decay Estimator",
    description: "Estimate circular-orbit semi-major-axis decay rate from drag area, mass, density, and velocity.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "c3-energy",
    title: "C3 Energy",
    description: "Convert characteristic energy into hyperbolic excess speed and parking-orbit departure delta-v.",
    category: "Orbital Mechanics",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Structures
  {
    isVisible: false,
    key: "structural-analysis-tool",
    title: "Structural Analysis Tool",
    description:
      "Comprehensive structural analysis for beams, plates, cylinders, and rods with material properties and stress calculations.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "beam-bending-deflection",
    title: "Beam Bending & Deflection",
    description: "Deflection, slope, shear, and moment for common beam load cases.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "column-buckling",
    title: "Column Buckling",
    description: "Euler buckling and effective length factors for structural members.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "fastener-shear-bearing",
    title: "Fastener Shear/Bearing",
    description: "Allowables and margins for rivets/bolts in single- and double-shear.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "composite-laminate-analyzer",
    title: "Composite Laminate Analyzer",
    description: "Classical laminate theory (ABD matrices), ply strains, and failure indices.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "pressure-vessel-stress",
    title: "Pressure Vessel Stress",
    description: "Hoop and longitudinal stresses for thin/thick-walled cylinders and spheres.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "stress-concentration-factor",
    title: "Stress Concentration Factor",
    description: "Kt values for common geometric features like holes, fillets, and notches.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "fatigue-life-estimator",
    title: "Fatigue Life Estimator",
    description: "Estimate high-cycle fatigue life from Basquin stress-life constants.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "torsion",
    title: "Torsion",
    description: "Shear stress and angle of twist for circular and non-circular cross-sections.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "plate-bending-calculator",
    title: "Plate Bending Calculator",
    description: "Deflection and stress in thin plates under various loading conditions.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "safety-factor-margin",
    title: "Safety Factor & Margin",
    description: "Calculate safety factors and margins of safety for structural designs.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "weld-strength-calculator",
    title: "Weld Strength Calculator",
    description: "Allowable loads and stress concentrations for welded joints.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "natural-frequency",
    title: "Natural Frequency",
    description: "First mode natural frequency for beams, plates, and simple structures.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "thermal-stress",
    title: "Thermal Stress",
    description:
      "Estimate constrained thermal stress and force from modulus, expansion coefficient, temperature change, and area.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "von-mises-stress",
    title: "Von Mises Stress",
    description: "Calculate plane-stress von Mises equivalent stress and safety factor.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "plate-buckling",
    title: "Plate Buckling",
    description: "Estimate elastic local buckling stress for a thin rectangular plate.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "shear-flow",
    title: "Shear Flow",
    description:
      "Calculate thin-wall shear flow and shear stress from shear force, first moment, inertia, and wall thickness.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "rivet-group-load-distribution",
    title: "Rivet Group Load Distribution",
    description: "Estimate direct and torsional shear per fastener for a circular rivet or bolt group.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "material-index-explorer",
    title: "Material Index Explorer",
    description:
      "Compare aerospace materials by specific stiffness, specific strength, material indices, and cost-adjusted performance.",
    category: "Structures",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Communications
  {
    isVisible: true,
    key: "radar-range",
    title: "Radar Range Equation",
    description: "Estimate maximum radar detection range based on system parameters.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "rf-link-budget",
    title: "RF Link Budget",
    description: "Compute one-way RF received power, carrier-to-noise ratio, data capacity, and link margin.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "antenna-gain",
    title: "Antenna Gain",
    description: "Calculate gain, beamwidth, effective aperture, and far-field distance for a parabolic reflector.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "free-space-path-loss",
    title: "Free Space Path Loss",
    description: "Calculate signal attenuation in free space for various frequencies and distances.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "doppler-shift",
    title: "Doppler Shift",
    description: "Calculate frequency shifts due to relative motion between transmitter and receiver.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "noise-figure",
    title: "Noise Figure",
    description: "Calculate system noise figure and noise temperature for cascaded amplifiers.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "modulation-index",
    title: "Modulation Index",
    description: "Calculate modulation index and bandwidth for AM, FM, and PM signals.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "bit-error-rate",
    title: "Bit Error Rate (BER)",
    description: "Calculate BER for various modulation schemes and signal-to-noise ratios.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "polarization-loss",
    title: "Polarization Loss",
    description: "Calculate signal loss due to polarization mismatch between antennas.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "atmospheric-attenuation",
    title: "Atmospheric Attenuation",
    description: "Combine gaseous, rain, cloud/fog, and miscellaneous atmospheric losses over a slant path.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "antenna-array",
    title: "Antenna Array",
    description: "Calculate beam steering, normalized pattern, and beamwidth for uniform linear antenna arrays.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "shannon-capacity",
    title: "Shannon Capacity",
    description: "Calculate theoretical channel capacity using Shannon's theorem.",
    category: "Communications",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Mission Planning
  {
    isVisible: false,
    key: "delta-v-tree-builder",
    title: "Delta-V Tree Builder",
    description: "Build staged mission delta-v trees with margins and staging losses.",
    category: "Mission Planning",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "payload-mass-budget",
    title: "Payload Mass Budget",
    description: "Roll up subsystem masses, contingencies, propellant, system margin, and launch capacity margin.",
    category: "Mission Planning",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "power-energy-budget",
    title: "Power & Energy Budget",
    description: "Size spacecraft solar-array and battery capacity from orbital sunlight, eclipse, load, and margins.",
    category: "Mission Planning",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "eclipse-duration",
    title: "Eclipse Duration",
    description: "Calculate circular-orbit eclipse duration from altitude, beta angle, and central-body parameters.",
    category: "Mission Planning",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "thermal-radiation-balance",
    title: "Thermal Radiation Balance",
    description: "Calculate radiative equilibrium temperature from absorbed power, area, and emissivity.",
    category: "Mission Planning",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "radiation-exposure-estimator",
    title: "Radiation Exposure Estimator",
    description: "Dose estimates through belts and deep space with shielding assumptions.",
    category: "Mission Planning",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "second-order-response",
    title: "Second-Order Response",
    description:
      "Calculate damping ratio response metrics such as overshoot, settling time, and damped natural frequency.",
    category: "Mission Planning",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "reaction-wheel-sizing",
    title: "Reaction Wheel Sizing",
    description:
      "Estimate reaction-wheel angular momentum storage, wheel inertia, and kinetic energy for an attitude slew torque.",
    category: "Mission Planning",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Astronomy
  {
    isVisible: false,
    key: "sunrise-sunset-calculator",
    title: "Sunrise/Sunset & Moonrise/Moonset Calculator",
    description: "Calculate sunrise, sunset, moonrise, and moonset times for any specific location and date.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "moon-phases-calculator",
    title: "Moon Phases Calculator",
    description: "Calculate lunar phases, illumination percentage, and phase dates for any specific location.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "eclipse-calculator",
    title: "Eclipse Calculator",
    description:
      "Calculate solar and lunar eclipses visible from any specific location with timing and visibility details.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "redshift-calculator",
    title: "Redshift Calculator",
    description:
      "Calculate cosmological distances, lookback times, and redshift relationships for astronomical objects.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "field-of-view",
    title: "Field of View",
    description: "Compute FOV for any camera + telescope/lens combination and object framing.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "pixel-scale-sampling",
    title: "Pixel Scale & Sampling",
    description: "Arcsec/pixel, Nyquist sampling, and seeing-limited resolution guidance.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "milky-way-core-planner",
    title: "Milky Way Core Planner",
    description: "Best dates/times and azimuth/elevation for core visibility at your location.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "meteor-shower-tracker",
    title: "Meteor Shower Tracker",
    description: "Peak rates, radiant altitude, and timing for major meteor showers.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "planetary-visibility-planner",
    title: "Planetary Visibility Planner",
    description: "Apparitions, elongations, and altitude windows for planets and bright asteroids.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "conjunction-occultation-finder",
    title: "Conjunction & Occultation Finder",
    description: "Predict close approaches and occultations for selected targets.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "polar-alignment-helper",
    title: "Polar Alignment Helper",
    description: "Altitude/azimuth offsets and reticle overlays for quick polar alignment.",
    category: "Astronomy",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Navigation
  {
    isVisible: false,
    key: "great-circle-route-planner",
    title: "Great-Circle Route Planner",
    description: "Plan and visualize shortest air routes with ETAs and waypoints.",
    category: "Navigation",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "geodesic-distance-bearings",
    title: "Geodesic Distance & Bearings",
    description: "Compute spherical great-circle distance plus initial and final bearings between coordinates.",
    category: "Navigation",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "wind-components",
    title: "Wind Components",
    description: "Calculate runway headwind/tailwind and crosswind components from wind direction and speed.",
    category: "Navigation",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "geoid-height-estimator",
    title: "Geoid Height (EGM96) Estimator",
    description: "Approximate geoid undulation to refine altitude conversions.",
    category: "Navigation",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // UAV Operations
  {
    isVisible: true,
    key: "drone-flight-time-estimator",
    title: "Drone Flight Time Estimator",
    description: "Estimate endurance from battery capacity, payload, and environment.",
    category: "UAV Operations",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "survey-grid-mapping-planner",
    title: "Survey Grid/Mapping Planner",
    description: "Plan UAV mapping line spacing, image interval, photo count, and flight time from camera overlap.",
    category: "UAV Operations",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "battery-sizing-uav",
    title: "Battery Sizing for UAV",
    description: "Estimate pack voltage, capacity, and C-rating for mission profiles.",
    category: "UAV Operations",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },

  // Photography / Imaging
  {
    isVisible: false,
    key: "golden-hour-sun-moon-planner",
    title: "Golden Hour & Sun/Moon Planner",
    description: "Sunrise/sunset, blue hour, moonrise/set, and illumination guidance.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "sun-moon-az-el-shadows",
    title: "Sun/Moon Az-El & Shadows",
    description: "Azimuth/elevation, shadow lengths, and subject alignment planning.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "ground-sample-distance",
    title: "Ground Sample Distance (GSD)",
    description: "Calculate pixel resolution, coverage area, and footprint for aerial/satellite photography missions.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "aircraft-tracking-rate",
    title: "Aircraft Tracking Rate",
    description: "Calculate aircraft angular tracking rate and exposure limit from speed, range, and crossing angle.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "satellite-streak",
    title: "Satellite Streak",
    description: "Calculate satellite streak length in arcseconds and pixels for camera exposures.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "telescope-focal-length",
    title: "Telescope Focal Length",
    description: "Calculate effective focal length, focal ratio, magnification, and exit pupil.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "rocket-exhaust-exposure-calculator",
    title: "Rocket Exhaust Exposure Calculator",
    description: "Calculate exposure settings for capturing rocket exhaust plumes and ignition sequences.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "aurora-exposure-calculator",
    title: "Aurora Exposure Calculator",
    description: "Calculate optimal shutter speed and ISO for capturing aurora based on intensity and movement.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "orbital-photography-planner",
    title: "Orbital Photography Planner",
    description: "Calculate optimal imaging times and sun angles for Earth observation photography.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: false,
    key: "meteor-trail-calculator",
    title: "Meteor Trail Calculator",
    description: "Calculate exposure settings and field of view for capturing meteor trails and fireballs.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
  {
    isVisible: true,
    key: "diffraction-resolution",
    title: "Diffraction Resolution",
    description: "Calculate Rayleigh angular resolution and target-plane separation for a circular aperture.",
    category: "Photography / Imaging",
    authors: [TOOL_AUTHOR_IDS.ELIOT_GEVERS],
  },
];

export const TOOL_DEFINITIONS: ToolManifest[] = [
  unitConverterTools,
  astronomicalUnitConverterTools,
  coordinateSystemConverterTools,
  scientificCalculatorTools,
  costAnalysisTools,
  isaCalculatorTools,
  aircraftWeightCalculatorTools,
  aircraftPerformanceBasicsTools,
  dynamicPressureCalculatorTools,
  rangeEnduranceAnalysisTools,
  climbDescentPerformanceTools,
  performanceEnvelopesTools,
  takeoffLandingDistanceTools,
  pitotStaticAirspeedTools,
  e6bFlightComputerTools,
  machCalculatorTools,
  reynoldsCalculatorTools,
  normalShockTools,
  isentropicFlowTools,
  liftDragCalculatorTools,
  sphereFlowCalculatorTools,
  dragPolarEstimatorTools,
  skinFrictionEstimatorTools,
  stagnationTemperatureCalculatorTools,
  obliqueShockTools,
  prandtlMeyerExpansionTools,
  airfoilGeneratorNacaTools,
  rocketEquationTools,
  propellantMassFractionTools,
  twrCalculatorTools,
  specificImpulseConverterTools,
  propellerPerformanceEstimatorTools,
  nozzleDesignCdTools,
  braytonCycleAnalyzerTools,
  electricPropulsionSizingTools,
  thrustSpecificFuelConsumptionTools,
  orbitalCalculatorTools,
  visVivaCalculatorTools,
  hohmannTransferTools,
  biEllipticTransferTools,
  sphereOfInfluenceCalculatorTools,
  hillSphereCalculatorTools,
  deltaVBudgetTools,
  hyperbolicTrajectoryCalculatorTools,
  orbitalElementsCalculatorTools,
  reentryHeatingCorridorTools,
  radarRangeTools,
  rfLinkBudgetTools,
  coordinatedTurnCalculatorTools,
  freeSpacePathLossTools,
  antennaGainCalculatorTools,
  antennaArrayCalculatorTools,
  shannonCapacityCalculatorTools,
  dopplerShiftCalculatorTools,
  noiseFigureCalculatorTools,
  polarizationLossCalculatorTools,
  planeChangeOptimizerTools,
  keplersEquationSolverTools,
  raanDriftCalculatorTools,
  sunSynchronousOrbitDesignerTools,
  columnBucklingCalculatorTools,
  safetyFactorCalculatorTools,
  pressureVesselStressTools,
  naturalFrequencyCalculatorTools,
  beamBendingDeflectionTools,
  torsionCalculatorTools,
  fastenerShearBearingTools,
  stressConcentrationFactorTools,
  fatigueLifeEstimatorTools,
  modulationIndexCalculatorTools,
  bitErrorRateCalculatorTools,
  atmosphericAttenuationTools,
  payloadMassBudgetTools,
  powerEnergyBudgetTools,
  eclipseDurationCalculatorTools,
  thermalRadiationBalanceTools,
  groundSampleDistanceCalculatorTools,
  droneFlightTimeEstimatorTools,
  batterySizingUavTools,
  surveyGridMappingPlannerTools,
  fieldOfViewCalculatorTools,
  pixelScaleSamplingTools,
  geodesicDistanceBearingsTools,
  windComponentsCalculatorTools,
  aircraftTrackingCalculatorTools,
  satelliteStreakCalculatorTools,
  telescopeFocalLengthCalculatorTools,
  wingLoadingStallSpeedTools,
  finiteWingLiftSlopeTools,
  boundaryLayerThicknessTools,
  prandtlGlauertCorrectionTools,
  aircraftGlideRangeTools,
  serviceCeilingEstimatorTools,
  actuatorDiskHoverTools,
  rocketBurnTimeTools,
  turbopumpPowerEstimatorTools,
  effectiveExhaustVelocityTools,
  compressorTipSpeedTools,
  launchAzimuthCalculatorTools,
  phasingManeuverCalculatorTools,
  groundTrackRepeatCycleTools,
  orbitalDragDecayEstimatorTools,
  c3EnergyCalculatorTools,
  thermalStressCalculatorTools,
  vonMisesStressCalculatorTools,
  plateBucklingCalculatorTools,
  shearFlowCalculatorTools,
  rivetGroupLoadDistributionTools,
  materialIndexExplorerTools,
  secondOrderResponseCalculatorTools,
  staticMarginCalculatorTools,
  reactionWheelSizingTools,
  diffractionResolutionCalculatorTools,
];
