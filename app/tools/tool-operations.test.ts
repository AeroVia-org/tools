import { describe, expect, it } from "vitest";
import { TOOL_CATALOG } from "@packages/backend/tools";
import {
  TOOL_DEFINITIONS,
  ToolOperationsError,
  discoverToolCandidates,
  executeToolOperation,
  getToolOperationSchema,
} from "@packages/backend/tools";

const manifestByKey = new Map(TOOL_DEFINITIONS.map((manifest) => [manifest.toolKey, manifest]));

const hasReservedDollarKey = (value: unknown): boolean => {
  if (Array.isArray(value)) {
    return value.some((item) => hasReservedDollarKey(item));
  }

  if (!value || typeof value !== "object") {
    return false;
  }

  for (const [key, nestedValue] of Object.entries(value)) {
    if (key.startsWith("$") || hasReservedDollarKey(nestedValue)) {
      return true;
    }
  }

  return false;
};

describe("Tool Operations", () => {
  it("requires key/title/description for every tool", () => {
    for (const tool of TOOL_CATALOG) {
      expect(tool.key.trim().length).toBeGreaterThan(0);
      expect(tool.title.trim().length).toBeGreaterThan(0);
      expect(tool.description.trim().length).toBeGreaterThan(0);
    }
  });

  it("has manifest coverage for all visible tools", () => {
    const visibleTools = TOOL_CATALOG.filter((tool) => tool.isVisible);

    for (const tool of visibleTools) {
      const manifest = manifestByKey.get(tool.key);
      expect(manifest).toBeDefined();

      if (!manifest) {
        continue;
      }

      if (manifest.operations.length > 0) {
        expect(manifest.operations.length).toBeGreaterThan(0);
      } else {
        expect(manifest.nonCallableReason?.trim().length ?? 0).toBeGreaterThan(0);
      }
    }
  });

  it("discovers relevant tools and excludes non-callable tools", () => {
    const isaCandidates = discoverToolCandidates("Calculate ISA density at 10km", 5);
    expect(isaCandidates.some((candidate) => candidate.toolKey === "isa-atmosphere")).toBe(true);

    const scientificCandidates = discoverToolCandidates("open scientific calculator", 5);
    expect(scientificCandidates.some((candidate) => candidate.toolKey === "scientific-calculator")).toBe(false);
  });

  it("returns operation schema on demand", () => {
    const schema = getToolOperationSchema("hohmann-transfer", "calculateHohmannTransfer");
    expect(schema).toBeDefined();
    expect(typeof schema).toBe("object");
    expect(hasReservedDollarKey(schema)).toBe(false);
  });
});

describe("Tool Execution", () => {
  const expectNumberClose = (result: unknown, key: string, expected: number, precision = 6) => {
    expect(result).toBeDefined();
    expect(typeof result).toBe("object");
    expect((result as Record<string, unknown>)[key]).toBeCloseTo(expected, precision);
  };

  const expectArrayLength = (result: unknown, key: string, expectedLength: number) => {
    expect(result).toBeDefined();
    expect(Array.isArray((result as Record<string, unknown>)[key])).toBe(true);
    expect(((result as Record<string, unknown>)[key] as unknown[]).length).toBe(expectedLength);
  };

  const expectJsonSafeResult = (value: unknown) => {
    expect(value).not.toBeUndefined();

    if (typeof value === "number") {
      expect(Number.isFinite(value)).toBe(true);
      return;
    }

    if (typeof value === "function" || typeof value === "symbol" || typeof value === "bigint") {
      throw new Error(`Tool result contains non-JSON value type: ${typeof value}`);
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        expectJsonSafeResult(item);
      }
      return;
    }

    if (value && typeof value === "object") {
      for (const nestedValue of Object.values(value)) {
        expectJsonSafeResult(nestedValue);
      }
    }
  };

  const verificationCases: Array<{
    toolKey: string;
    operation: string;
    args: Record<string, unknown>;
    assert: (result: unknown) => void;
  }> = [
    // Verification source: NIST SP 811 and BIPM SI Brochure unit prefixes.
    {
      toolKey: "unit-converter",
      operation: "convertUnit",
      args: { value: 1000, fromUnit: "m", toUnit: "km", category: "Length" },
      assert: (result) => expectNumberClose(result, "result", 1),
    },
    {
      toolKey: "unit-converter",
      operation: "getUnitsForCategory",
      args: { category: "Length" },
      assert: (result) => expectArrayLength(result, "units", 9),
    },
    {
      toolKey: "unit-converter",
      operation: "convertUnit",
      args: { value: 1, fromUnit: "hp", toUnit: "W", category: "Power" },
      assert: (result) => expectNumberClose(result, "result", 745.69987158227),
    },
    {
      toolKey: "unit-converter",
      operation: "convertUnit",
      args: { value: 491.67, fromUnit: "R", toUnit: "K", category: "Temperature" },
      assert: (result) => expectNumberClose(result, "result", 273.15),
    },
    // Verification source: IAU 2012 Resolution B2 defining the astronomical unit as exactly 149,597,870,700 m.
    {
      toolKey: "astronomical-unit-converter",
      operation: "convertDistance",
      args: { value: 1, fromUnit: "AU", toUnit: "km" },
      assert: (result) => expectNumberClose(result, "result", 149597870.7),
    },
    // Verification source: NGA/NIMA TR8350.2 WGS 84, equatorial radius a = 6,378,137 m.
    {
      toolKey: "coordinate-system-converter",
      operation: "llaToEcef",
      args: { latDeg: 0, lonDeg: 0, alt: 0 },
      assert: (result) => {
        expectNumberClose(result, "x", 6378137);
        expectNumberClose(result, "y", 0);
        expectNumberClose(result, "z", 0);
      },
    },
    {
      toolKey: "coordinate-system-converter",
      operation: "ecefToLla",
      args: { x: 6378137, y: 0, z: 0 },
      assert: (result) => {
        expectNumberClose(result, "latDeg", 0);
        expectNumberClose(result, "lonDeg", 0);
        expectNumberClose(result, "alt", 0);
      },
    },
    // Verification source: EPSG Guidance Note 7-2 / NGA UTM grid convention; lon=0°, lat=0° is in UTM zone 31N
    // with easting about 166,021.443 m and northing 0 m on WGS84.
    {
      toolKey: "coordinate-system-converter",
      operation: "llaToUtm",
      args: { latDeg: 0, lonDeg: 0, alt: 0 },
      assert: (result) => {
        expectNumberClose(result, "zone", 31, 6);
        expect((result as Record<string, unknown>).hemisphere).toBe("N");
        expect((result as Record<string, unknown>).band).toBe("N");
        expectNumberClose(result, "easting", 166021.44317933184, 6);
        expectNumberClose(result, "northing", 0, 6);
      },
    },
    {
      toolKey: "coordinate-system-converter",
      operation: "utmToLla",
      args: { zone: 31, hemisphere: "N", easting: 166021.44317933184, northing: 0 },
      assert: (result) => {
        expectNumberClose(result, "latDeg", 0, 6);
        expectNumberClose(result, "lonDeg", 0, 6);
      },
    },
    {
      toolKey: "coordinate-system-converter",
      operation: "llaToMgrs",
      args: { latDeg: 0, lonDeg: 0, alt: 0, precision: 5 },
      assert: (result) => {
        expect((result as Record<string, unknown>).mgrs).toBe("31NAA6602100000");
        expect((result as Record<string, unknown>).precision).toBe(5);
      },
    },
    {
      toolKey: "coordinate-system-converter",
      operation: "mgrsToUtm",
      args: { mgrs: "31NAA6602100000" },
      assert: (result) => {
        expectNumberClose(result, "zone", 31, 6);
        expect((result as Record<string, unknown>).hemisphere).toBe("N");
        expect((result as Record<string, unknown>).band).toBe("N");
        expectNumberClose(result, "easting", 166021, 6);
        expectNumberClose(result, "northing", 0, 6);
      },
    },
    {
      toolKey: "coordinate-system-converter",
      operation: "utmToMgrs",
      args: { zone: 31, hemisphere: "N", easting: 166021.44317933184, northing: 0, precision: 5 },
      assert: (result) => {
        expect((result as Record<string, unknown>).mgrs).toBe("31NAA6602100000");
      },
    },
    {
      toolKey: "coordinate-system-converter",
      operation: "mgrsToLla",
      args: { mgrs: "31UDQ4825211954" },
      assert: (result) => {
        expectNumberClose(result, "latDeg", 48.85839181371272, 6);
        expectNumberClose(result, "lonDeg", 2.2945000962992026, 6);
      },
    },
    // Verification source: U.S. Standard Atmosphere 1976, troposphere equations at 1,000 m.
    {
      toolKey: "isa-atmosphere",
      operation: "calculateIsaFromAltitude",
      args: { altitudeMeters: 1000 },
      assert: (result) => {
        expectNumberClose(result, "temperature", 281.6510223716947, 6);
        expectNumberClose(result, "pressure", 89876.2851872712, 3);
        expectNumberClose(result, "density", 1.1116589850558267, 6);
      },
    },
    {
      toolKey: "isa-atmosphere",
      operation: "calculateIsaFromPressure",
      args: { pressurePa: 89876.2851872712 },
      assert: (result) => expectNumberClose(result, "altitude", 1000, 6),
    },
    {
      toolKey: "isa-atmosphere",
      operation: "calculateIsaFromTemperature",
      args: { temperatureK: 281.6510223716947 },
      assert: (result) => expectNumberClose(result, "altitude", 1000, 6),
    },
    // Verification source: Raymer, Aircraft Design: A Conceptual Approach, preliminary weight fraction bookkeeping W0 = We + Wf + Wp + Wc.
    {
      toolKey: "aircraft-weight-sizing",
      operation: "calculateAircraftWeight",
      args: {
        aircraftType: "commercial-airliner",
        missionType: "medium-range",
        takeoffWeight: 80000,
        weightUnit: "kg",
        distanceUnit: "km",
      },
      assert: (result) => {
        expectNumberClose(result, "takeoffWeight", 80000, 6);
        expectNumberClose(result, "emptyWeight", 37600, 6);
        expectNumberClose(result, "fuelWeight", 20000, 6);
        expectNumberClose(result, "payloadWeight", 18400, 6);
        expectNumberClose(result, "crewWeight", 4000, 6);
        expectNumberClose(result, "cruiseLiftCoefficient", 0.5263135327506734, 6);
      },
    },
    // Verification source: Breguet range/endurance equations from Raymer, Aircraft Design: A Conceptual Approach,
    // with ISA density from U.S. Standard Atmosphere 1976 at 11,000 geometric m for the cruise context.
    {
      toolKey: "aircraft-weight-sizing",
      operation: "calculateAircraftWeight",
      args: {
        aircraftType: "commercial-airliner",
        missionType: "medium-range",
        takeoffWeight: 80000,
        range: 4500,
        cruiseAltitude: 11000,
        cruiseSpeed: 240,
        liftToDragRatio: 18,
        specificFuelConsumption: 0.55,
        reserveMinutes: 60,
        wingLoading: 5800,
        thrustToWeightRatio: 0.32,
        weightUnit: "kg",
        distanceUnit: "km",
      },
      assert: (result) => {
        expectNumberClose(result, "fuelWeight", 15795.42194452852, 6);
        expectNumberClose(result, "cruiseAirDensity", 0.3648015641865601, 9);
        expectNumberClose(result, "dynamicPressure", 10506.285048572932, 6);
        expectNumberClose(result, "cruiseLiftCoefficient", 0.5520505081658539, 6);
        expect((result as { assumptionSources: Record<string, string> }).assumptionSources.liftToDragRatio).toBe(
          "override",
        );
        expect((result as { assumptionSources: Record<string, string> }).assumptionSources.fuelWeight).toBe(
          "mission-range",
        );
      },
    },
    {
      toolKey: "aircraft-weight-sizing",
      operation: "getAircraftTypeOptions",
      args: {},
      assert: (result) => expectArrayLength(result, "aircraftTypes", 7),
    },
    {
      toolKey: "aircraft-weight-sizing",
      operation: "getMissionTypeOptions",
      args: {},
      assert: (result) => expectArrayLength(result, "missionTypes", 6),
    },
    // Verification source: Anderson, Introduction to Flight, parabolic drag polar CD = CD0 + K CL^2 and (L/D)max = 1/(2 sqrt(CD0 K)).
    {
      toolKey: "aircraft-performance-basics",
      operation: "calculateDragPolarPerformance",
      args: {
        weightN: 10000,
        wingAreaM2: 16.2,
        aspectRatio: 7.32,
        oswaldEfficiency: 0.8,
        zeroLiftDragCoefficient: 0.025,
        airDensityKgM3: 1.225,
      },
      assert: (result) => {
        expectNumberClose(result, "inducedDragFactor", 0.05435619641116643, 10);
        expectNumberClose(result, "optimumLiftCoefficient", 0.6781807756679231, 10);
        expectNumberClose(result, "maximumLiftToDragRatio", 13.563615513358462, 10);
        expectNumberClose(result, "minimumDragSpeedMps", 38.54931886770941, 10);
      },
    },
    {
      toolKey: "aircraft-performance-basics",
      operation: "calculatePerformanceAtSpeed",
      args: {
        weightN: 10000,
        wingAreaM2: 16.2,
        aspectRatio: 7.32,
        oswaldEfficiency: 0.8,
        zeroLiftDragCoefficient: 0.025,
        airDensityKgM3: 1.225,
        trueAirspeedMps: 45,
      },
      assert: (result) => {
        expectNumberClose(result, "liftCoefficient", 0.4976842131457063, 10);
        expectNumberClose(result, "dragCoefficient", 0.03846346324284057, 10);
        expectNumberClose(result, "liftToDragRatio", 12.939142011304538, 10);
        expectNumberClose(result, "powerRequiredW", 34778.19469071818, 6);
      },
    },
    {
      toolKey: "aircraft-performance-basics",
      operation: "generatePerformanceCurve",
      args: {
        weightN: 10000,
        wingAreaM2: 16.2,
        aspectRatio: 7.32,
        oswaldEfficiency: 0.8,
        zeroLiftDragCoefficient: 0.025,
        airDensityKgM3: 1.225,
        minSpeedMps: 20,
        maxSpeedMps: 95,
        pointCount: 8,
      },
      assert: (result) => expectArrayLength(result, "points", 8),
    },
    // Verification source: Raymer, Aircraft Design: A Conceptual Approach, Breguet range R = (V/c)(L/D)ln(Wi/Wf).
    {
      toolKey: "range-endurance-analysis",
      operation: "calculateRangeEndurance",
      args: {
        initialWeight: 80000,
        finalWeight: 60000,
        cruiseSpeed: 230,
        specificFuelConsumption: 0.6,
        liftToDragRatio: 17,
      },
      assert: (result) => {
        expectNumberClose(result, "rangeKm", 6749.021419718779, 6);
        expectNumberClose(result, "enduranceHours", 8.150992052800458, 6);
        expectNumberClose(result, "fuelFraction", 0.25, 6);
      },
    },
    {
      toolKey: "range-endurance-analysis",
      operation: "calculateRequiredFuelFractionForRange",
      args: { targetRangeKm: 5000, cruiseSpeed: 230, specificFuelConsumption: 0.6, liftToDragRatio: 17 },
      assert: (result) => expectNumberClose(result, "requiredFuelFraction", 0.19194788982742417, 6),
    },
    {
      toolKey: "range-endurance-analysis",
      operation: "calculateRequiredFuelFractionForEndurance",
      args: { targetEnduranceHours: 5, specificFuelConsumption: 0.6, liftToDragRatio: 17 },
      assert: (result) => expectNumberClose(result, "requiredFuelFraction", 0.16177656757699999, 6),
    },
    // Verification source: Anderson, Introduction to Flight, steady climb relation ROC = (T - D)V/W.
    {
      toolKey: "climb-descent-performance",
      operation: "calculateClimbPerformance",
      args: { thrustN: 12000, dragN: 8000, trueAirspeedMps: 70, weightN: 30000 },
      assert: (result) => {
        expectNumberClose(result, "excessThrustN", 4000, 6);
        expectNumberClose(result, "rateOfClimbMps", 9.333333333333334, 6);
        expectNumberClose(result, "rateOfClimbFpm", 1837.270341207349, 6);
        expectNumberClose(result, "climbAngleDeg", 7.662255660766544, 6);
      },
    },
    // Verification source: FAA Airplane Flying Handbook, glide distance follows altitude times glide ratio in still air.
    {
      toolKey: "climb-descent-performance",
      operation: "calculateGlidePerformance",
      args: { altitudeM: 1000, liftToDragRatio: 10, glideSpeedMps: 40 },
      assert: (result) => {
        expectNumberClose(result, "glideDistanceM", 10000, 6);
        expectNumberClose(result, "glideDistanceKm", 10, 6);
        expectNumberClose(result, "glideAngleDeg", 5.710593137499643, 6);
        expectNumberClose(result, "sinkRateMps", 3.980148760839956, 6);
      },
    },
    // Verification source: FAA Pilot's Handbook of Aeronautical Knowledge, time = distance/rate for climb planning.
    {
      toolKey: "climb-descent-performance",
      operation: "calculateTimeToClimb",
      args: { altitudeGainM: 3000, rateOfClimbMps: 5 },
      assert: (result) => {
        expectNumberClose(result, "timeSeconds", 600, 6);
        expectNumberClose(result, "timeMinutes", 10, 6);
      },
    },
    // Verification source: 14 CFR Part 23/FAA flight-envelope convention, maneuver speed relation VA = VS sqrt(nlimit).
    {
      toolKey: "performance-envelopes",
      operation: "calculateVnEnvelope",
      args: {
        stallSpeedMps: 50,
        positiveLimitLoadFactor: 3.8,
        negativeLimitLoadFactor: -1.52,
        designDiveSpeedMps: 160,
      },
      assert: (result) => {
        expectNumberClose(result, "maneuverSpeedMps", 97.46794344808963, 6);
        expectNumberClose(result, "negativeStallSpeedMps", 61.644140029689765, 6);
        expectArrayLength(result, "positiveStallBoundary", 32);
        expectArrayLength(result, "envelopePolygon", 6);
      },
    },
    {
      toolKey: "performance-envelopes",
      operation: "calculateStallSpeedForLoad",
      args: { stallSpeedMps: 50, loadFactor: 2.5 },
      assert: (result) => expectNumberClose(result, "requiredSpeedMps", 79.05694150420949, 6),
    },
    // Verification source: FAA Airplane Flying Handbook takeoff/landing speed planning concepts with constant-acceleration kinematics s = V^2/(2a).
    {
      toolKey: "takeoff-landing-distance",
      operation: "calculateTakeoffGroundRoll",
      args: { stallSpeedMps: 26, liftoffSpeedFactor: 1.2, averageAccelerationMps2: 2.4, safetyFactor: 1.15 },
      assert: (result) => {
        expectNumberClose(result, "liftoffSpeedMps", 31.2, 6);
        expectNumberClose(result, "groundRollM", 202.8, 6);
        expectNumberClose(result, "requiredRunwayM", 233.22, 6);
      },
    },
    {
      toolKey: "takeoff-landing-distance",
      operation: "calculateLandingGroundRoll",
      args: {
        stallSpeedMps: 24,
        approachSpeedFactor: 1.3,
        touchdownSpeedFactor: 0.9,
        averageDecelerationMps2: 2.8,
        safetyFactor: 1.67,
      },
      assert: (result) => {
        expectNumberClose(result, "approachSpeedMps", 31.2, 6);
        expectNumberClose(result, "touchdownSpeedMps", 28.08, 6);
        expectNumberClose(result, "groundRollM", 140.80114285714288, 6);
        expectNumberClose(result, "requiredRunwayM", 235.1379085714286, 6);
      },
    },
    {
      toolKey: "takeoff-landing-distance",
      operation: "calculateRunwayMargin",
      args: { availableRunwayM: 900, requiredRunwayM: 235.1379085714286 },
      assert: (result) => {
        expectNumberClose(result, "marginM", 664.8620914285714, 6);
        expectNumberClose(result, "marginPercent", 73.87356571428572, 6);
      },
    },
    // Verification source: FAA Pilot's Handbook of Aeronautical Knowledge, wind triangle and density-altitude E6B planning methods.
    {
      toolKey: "e6b-flight-computer",
      operation: "calculateWindCorrection",
      args: { trueCourseDeg: 90, trueAirspeedKt: 120, windDirectionFromDeg: 180, windSpeedKt: 20 },
      assert: (result) => {
        expectNumberClose(result, "crosswindComponentKt", 20, 6);
        expectNumberClose(result, "windCorrectionAngleDeg", 9.594068226860461, 6);
        expectNumberClose(result, "trueHeadingDeg", 99.59406822686049, 6);
        expectNumberClose(result, "groundSpeedKt", 118.32159566199232, 6);
      },
    },
    {
      toolKey: "e6b-flight-computer",
      operation: "calculateDensityAltitude",
      args: { pressureAltitudeFt: 5000, outsideAirTemperatureC: 20 },
      assert: (result) => {
        expectNumberClose(result, "isaTemperatureC", 5, 6);
        expectNumberClose(result, "isaDeviationC", 15, 6);
        expectNumberClose(result, "densityAltitudeFt", 6800, 6);
      },
    },
    // Verification source: Anderson, Introduction to Flight, speed of sound relation a = sqrt(gamma R T).
    {
      toolKey: "mach-number",
      operation: "calculateMachNumber",
      args: { airspeedMS: 300, altitudeM: 0 },
      assert: (result) => {
        expectNumberClose(result, "speedOfSound", 340.2941077869353, 6);
        expectNumberClose(result, "machNumber", 0.881590345522132, 6);
      },
    },
    {
      toolKey: "mach-number",
      operation: "calculateAirspeed",
      args: { machNumber: 1, altitudeM: 0 },
      assert: (result) => expectNumberClose(result, "airspeed", 340.2941077869353, 6),
    },
    // Verification source: White, Fluid Mechanics, Reynolds number definition Re = rho V L / mu = V L / nu.
    {
      toolKey: "reynolds-number",
      operation: "calculateReynoldsNumber",
      args: { velocity: 40, characteristicLength: 1.5, density: 1.2, dynamicViscosity: 1.8e-5, isInternal: false },
      assert: (result) => expectNumberClose(result, "reynoldsNumber", 4000000),
    },
    {
      toolKey: "reynolds-number",
      operation: "calculateReynoldsNumberKinematic",
      args: { velocity: 40, characteristicLength: 1.5, kinematicViscosity: 1.5e-5, isInternal: false },
      assert: (result) => expectNumberClose(result, "reynoldsNumber", 4000000),
    },
    {
      toolKey: "reynolds-number",
      operation: "calculateKinematicViscosity",
      args: { density: 1.2, dynamicViscosity: 1.8e-5 },
      assert: (result) => expectNumberClose(result, "result", 1.5e-5, 10),
    },
    {
      toolKey: "reynolds-number",
      operation: "calculateDynamicViscosity",
      args: { density: 1.2, kinematicViscosity: 1.5e-5 },
      assert: (result) => expectNumberClose(result, "result", 1.8e-5, 10),
    },
    // Verification source: Anderson, Modern Compressible Flow, normal shock table for gamma = 1.4 and M1 = 2.0.
    {
      toolKey: "normal-shock",
      operation: "calculateNormalShock",
      args: { mach1: 2.0 },
      assert: (result) => {
        expectNumberClose(result, "mach2", 0.5773502691896257, 6);
        expectNumberClose(result, "pressureRatio", 4.5, 6);
        expectNumberClose(result, "densityRatio", 2.666666666666667, 6);
        expectNumberClose(result, "temperatureRatio", 1.6875, 6);
        expectNumberClose(result, "totalPressureRatio", 0.7208738614847455, 6);
      },
    },
    {
      toolKey: "normal-shock",
      operation: "calculateFromPitotRatio",
      args: { pitotRatio: 5.640440812823318 },
      assert: (result) => expectNumberClose(result, "mach1", 2, 6),
    },
    // Verification source: Anderson, Modern Compressible Flow, isentropic-flow table for gamma = 1.4 and M = 2.0.
    {
      toolKey: "isentropic-flow",
      operation: "calculateIsentropicFlow",
      args: { mach: 2.0 },
      assert: (result) => {
        expectNumberClose(result, "pressureRatio", 0.12780452546295093, 8);
        expectNumberClose(result, "temperatureRatio", 0.5555555555555556, 8);
        expectNumberClose(result, "densityRatio", 0.23004814583331165, 8);
        expectNumberClose(result, "areaRatio", 1.6875, 8);
      },
    },
    {
      toolKey: "isentropic-flow",
      operation: "findMachFromPressureRatio",
      args: { pressureRatio: 0.12780452546295096 },
      assert: (result) => expectNumberClose(result, "mach", 2, 6),
    },
    {
      toolKey: "isentropic-flow",
      operation: "findMachFromAreaRatio",
      args: { areaRatio: 1.6875, supersonic: true },
      assert: (result) => expectNumberClose(result, "mach", 2, 6),
    },
    {
      toolKey: "isentropic-flow",
      operation: "findMachFromTemperatureRatio",
      args: { temperatureRatio: 0.5555555555555556 },
      assert: (result) => expectNumberClose(result, "mach", 2, 6),
    },
    // Verification source: Anderson, Fundamentals of Aerodynamics, finite-wing lift and parabolic drag-polar equations.
    {
      toolKey: "lift-drag",
      operation: "calculateLiftAndDrag",
      args: {
        velocity: 80,
        altitude: 0,
        angleOfAttack: 5,
        wingArea: 16,
        wingSpan: 10,
        aspectRatio: 6.25,
        airfoilType: "naca-2412",
      },
      assert: (result) => {
        expectNumberClose(result, "dynamicPressure", 3920.039251170223, 6);
        expectNumberClose(result, "cl", 0.7708957878352716, 6);
        expectNumberClose(result, "lift", 48351.06795001691, 6);
      },
    },
    {
      toolKey: "lift-drag",
      operation: "calculateLiftDragCurve",
      args: {
        conditions: {
          velocity: 80,
          altitude: 0,
          wingArea: 16,
          wingSpan: 10,
          aspectRatio: 6.25,
          airfoilType: "naca-2412",
        },
        angleRange: { min: -5, max: 15, steps: 5 },
      },
      assert: (result) => {
        expect(Array.isArray(result)).toBe(true);
        expect(result).toHaveLength(5);
        expect((result as Array<{ angleOfAttack: number }>)[0].angleOfAttack).toBe(-5);
      },
    },
    {
      toolKey: "lift-drag",
      operation: "getAirfoilTypes",
      args: {},
      assert: (result) => expectArrayLength(result, "airfoilTypes", 5),
    },
    // Verification source: Anderson, Modern Compressible Flow, oblique shock table for gamma = 1.4, M1 = 2.0, theta = 10 deg.
    {
      toolKey: "oblique-shock",
      operation: "calculateObliqueShock",
      args: { upstreamMach: 2, deflectionAngleDeg: 10, gamma: 1.4, solution: "weak" },
      assert: (result) => {
        expectNumberClose(result, "waveAngle", 39.318906252409974, 5);
        expectNumberClose(result, "downstreamMach", 1.6401200223040888, 5);
        expectNumberClose(result, "pressureRatio", 1.7069758155444152, 5);
        expectNumberClose(result, "stagnationPressureRatio", 0.9846242021454861, 5);
      },
    },
    {
      toolKey: "oblique-shock",
      operation: "calculateMaxDeflectionAngle",
      args: { upstreamMach: 2, gamma: 1.4 },
      assert: (result) => {
        expectNumberClose(result, "maxTheta", 22.973530755465823, 4);
        expectNumberClose(result, "betaAtMaxTheta", 64.67499999910714, 3);
      },
    },
    // Verification source: Anderson, Modern Compressible Flow, Prandtl-Meyer function table for gamma = 1.4.
    {
      toolKey: "prandtl-meyer-expansion",
      operation: "calculatePrandtlMeyerFunction",
      args: { mach: 2, gamma: 1.4 },
      assert: (result) => {
        expectNumberClose(result, "prandtlMeyerAngleDeg", 26.379760813416457, 6);
        expectNumberClose(result, "machAngleDeg", 30, 6);
      },
    },
    {
      toolKey: "prandtl-meyer-expansion",
      operation: "calculateExpansionFan",
      args: { upstreamMach: 2, turnAngleDeg: 10, gamma: 1.4 },
      assert: (result) => {
        expectNumberClose(result, "downstreamMach", 2.384887154593069, 6);
        expectNumberClose(result, "downstreamPrandtlMeyerAngleDeg", 36.37976081341646, 6);
      },
    },
    // Verification source: Abbott and von Doenhoff, Theory of Wing Sections, NACA 4-digit thickness/camber equations.
    {
      toolKey: "airfoil-generator-naca",
      operation: "generateNaca4Airfoil",
      args: { code: "2412", pointCount: 11 },
      assert: (result) => {
        expectNumberClose(result, "maximumCamber", 0.02, 6);
        expectNumberClose(result, "maximumCamberLocation", 0.4, 6);
        expectNumberClose(result, "maximumThickness", 0.12, 6);
        expectArrayLength(result, "points", 11);
        const points = (result as { points: Array<{ x: number; upperY: number; lowerY: number }> }).points;
        expect(points[0].x).toBeCloseTo(0, 6);
        expect(points[10].x).toBeCloseTo(1, 6);
      },
    },
    // Verification source: Clift, Grace, and Weber, Bubbles, Drops, and Particles; Schiller-Naumann sphere drag correlation.
    {
      toolKey: "sphere-flow",
      operation: "calculateSphereFlow",
      args: { diameter: 0.1, velocity: 10, temperature: 293.15, fluidType: "air" },
      assert: (result) => {
        expectNumberClose(result, "reynoldsNumber", 66426.61207110895, 6);
        expectNumberClose(result, "dragCoefficient", 0.2710631588538387, 6);
        expectNumberClose(result, "dragForce", 0.12819621357106223, 6);
      },
    },
    {
      toolKey: "sphere-flow",
      operation: "calculateSphereDragCoefficient",
      args: { reynolds: 1 },
      assert: (result) => expectNumberClose(result, "dragCoefficient", 27.600009882120418, 6),
    },
    {
      toolKey: "sphere-flow",
      operation: "generateDragCoefficientTable",
      args: {},
      assert: (result) => expectArrayLength(result, "points", 271),
    },
    // Verification source: Sutton and Biblarz, Rocket Propulsion Elements, Tsiolkovsky equation delta-v = Isp g0 ln(m0/mf).
    {
      toolKey: "rocket-equation",
      operation: "calculateDeltaV",
      args: { initialMass: 1000, finalMass: 500, specificImpulse: 300 },
      assert: (result) => expectNumberClose(result, "deltaV", 2039.2355394714561, 6),
    },
    {
      toolKey: "rocket-equation",
      operation: "calculateInitialMass",
      args: { finalMass: 500, deltaV: 2039.2355394714561, specificImpulse: 300 },
      assert: (result) => expectNumberClose(result, "initialMass", 1000, 6),
    },
    {
      toolKey: "rocket-equation",
      operation: "calculateRequiredSpecificImpulse",
      args: { initialMass: 1000, finalMass: 500, deltaV: 2039.2355394714561 },
      assert: (result) => expectNumberClose(result, "specificImpulse", 300, 6),
    },
    // Verification source: Sutton and Biblarz, Rocket Propulsion Elements, mass fraction definitions.
    {
      toolKey: "propellant-mass-fraction",
      operation: "calculatePropellantMassFraction",
      args: { initialMassKg: 1000, finalMassKg: 300 },
      assert: (result) => {
        expectNumberClose(result, "propellantMassFraction", 0.7, 6);
        expectNumberClose(result, "structuralMassFraction", 0.3, 6);
      },
    },
    // Verification source: Anderson, Introduction to Flight, thrust-to-weight ratio T/W.
    {
      toolKey: "thrust-to-weight-ratio",
      operation: "calculateTWR",
      args: { thrustN: 25000, massKg: 1500 },
      assert: (result) => {
        expectNumberClose(result, "twr", 1.6995270216298806, 6);
        expect((result as Record<string, unknown>).flightCapabilityClass).toBe("good");
      },
    },
    {
      toolKey: "thrust-to-weight-ratio",
      operation: "calculateRequiredThrust",
      args: { twr: 1.6995270216298806, massKg: 1500 },
      assert: (result) => expectNumberClose(result, "thrust", 25000, 5),
    },
    {
      toolKey: "thrust-to-weight-ratio",
      operation: "calculateMaximumMass",
      args: { thrustN: 25000, twr: 1.6995270216298806 },
      assert: (result) => expectNumberClose(result, "mass", 1500, 5),
    },
    // Verification source: Sutton and Biblarz, Rocket Propulsion Elements, c = Isp g0.
    {
      toolKey: "specific-impulse-converter",
      operation: "convertSpecificImpulse",
      args: { value: 300, unit: "seconds" },
      assert: (result) => {
        expectNumberClose(result, "metersPerSecond", 2941.995, 6);
        expect((result as Record<string, unknown>).performanceClass).toBe("good");
      },
    },
    {
      toolKey: "specific-impulse-converter",
      operation: "getCommonSpecificImpulseValues",
      args: {},
      assert: (result) => expectArrayLength(result, "values", 6),
    },
    // Verification source: MIT Unified Propulsion propeller nondimensional coefficients:
    // J = V/(nD), CT = T/(rho n^2 D^4), CP = P/(rho n^3 D^5), eta = TV/P.
    {
      toolKey: "propeller-performance-estimator",
      operation: "analyzePropellerPerformance",
      args: {
        flightSpeedMps: 35,
        rpm: 2400,
        diameterM: 1.9,
        thrustN: 1200,
        shaftPowerW: 60000,
        airDensityKgM3: 1.225,
      },
      assert: (result) => {
        expectNumberClose(result, "advanceRatio", 0.4605263157894737, 10);
        expectNumberClose(result, "thrustCoefficient", 0.04697975751867954, 12);
        expectNumberClose(result, "powerCoefficient", 0.030907735209657596, 12);
        expectNumberClose(result, "propulsiveEfficiency", 0.7, 12);
      },
    },
    // Verification source: NASA Glenn isentropic nozzle relations and Sutton/Biblarz thrust equation
    // F = mdot Ve + (pe - pa) Ae for a perfect-gas C-D nozzle.
    {
      toolKey: "nozzle-design-cd",
      operation: "calculateIdealCdNozzle",
      args: {
        chamberPressurePa: 3500000,
        chamberTemperatureK: 3400,
        throatAreaM2: 0.01,
        exitMach: 3,
        ambientPressurePa: 101325,
        gamma: 1.22,
        gasConstantJKgK: 355,
      },
      assert: (result) => {
        expectNumberClose(result, "exitAreaRatio", 6.3394755141210455, 10);
        expectNumberClose(result, "massFlowKgS", 20.783529168642673, 10);
        expectNumberClose(result, "totalThrustN", 52096.21957521155, 6);
        expectNumberClose(result, "specificImpulseS", 255.60317164926767, 8);
        expect((result as Record<string, unknown>).expansionState).toBe("overexpanded");
      },
    },
    // Verification source: Bate, Mueller, and White, Fundamentals of Astrodynamics, circular orbit v = sqrt(mu/r), T = 2 pi sqrt(r^3/mu).
    {
      toolKey: "circular-orbit",
      operation: "calculateOrbitalProperties",
      args: { altitudeKm: 400 },
      assert: (result) => {
        expectNumberClose(result, "velocityMs", 7672.4904132836045, 6);
        expectNumberClose(result, "periodS", 5544.933316730677, 6);
      },
    },
    // Verification source: Bate, Mueller, and White, Fundamentals of Astrodynamics, Hohmann transfer equations.
    {
      toolKey: "hohmann-transfer",
      operation: "calculateHohmannTransfer",
      args: { initialAltitudeKm: 400, finalAltitudeKm: 35786 },
      assert: (result) => {
        expectNumberClose(result, "deltaV1Ms", 2399.318309045663, 6);
        expectNumberClose(result, "deltaV2Ms", 1457.2057290952985, 6);
        expectNumberClose(result, "totalDeltaVMs", 3856.5240381409617, 6);
      },
    },
    // Verification source: Bate, Mueller, and White, Fundamentals of Astrodynamics, vis-viva equation applied
    // to two half-ellipses for a coplanar bi-elliptic transfer between circular orbits.
    {
      toolKey: "bi-elliptic-transfer",
      operation: "calculateBiEllipticTransfer",
      args: {
        initialRadiusKm: 7000,
        finalRadiusKm: 105000,
        transferApoapsisRadiusKm: 210000,
        gravitationalParameterKm3S2: 398600.4418,
      },
      assert: (result) => {
        expectNumberClose(result, "firstBurnDeltaVKms", 2.952141970198027, 10);
        expectNumberClose(result, "secondBurnDeltaVKms", 0.7749593658909082, 10);
        expectNumberClose(result, "thirdBurnDeltaVKms", 0.3014158343235076, 10);
        expectNumberClose(result, "totalDeltaVKms", 4.028517170412442, 10);
        expect((result as Record<string, unknown>).isLowerDeltaVThanHohmann).toBe(true);
      },
    },
    // Verification source: Wertz, Everett, and Puschell, Space Mission Engineering, mission delta-v budget summation.
    {
      toolKey: "delta-v-budget",
      operation: "calculateDeltaVBudget",
      args: {
        phases: [
          { name: "Launch to LEO", deltaV: 9400, category: "launch", isEnabled: true },
          { name: "LEO to GTO", deltaV: 2400, category: "transfer", isEnabled: true },
        ],
      },
      assert: (result) => {
        expectNumberClose(result, "totalDeltaV", 11800, 6);
        expectNumberClose(result, "enabledTotalDeltaVKm", 11.8, 6);
        expect((result as Record<string, unknown>).missionComplexityClass).toBe("very-high");
      },
    },
    {
      toolKey: "delta-v-budget",
      operation: "convertDeltaV",
      args: { value: 1, fromUnit: "km/s", toUnit: "m/s" },
      assert: (result) => expectNumberClose(result, "result", 1000, 6),
    },
    {
      toolKey: "delta-v-budget",
      operation: "getCommonDeltaVValues",
      args: {},
      assert: (result) => expectArrayLength(result, "values", 13),
    },
    // Verification source: Bate, Mueller, and White, Fundamentals of Astrodynamics, hyperbolic excess and flyby geometry.
    {
      toolKey: "hyperbolic-trajectory",
      operation: "calculateHyperbolicFlyby",
      args: {
        gravitationalParameterKm3S2: 398600.4418,
        periapsisRadiusKm: 6678,
        hyperbolicExcessVelocityKms: 3.2,
      },
      assert: (result) => {
        expectNumberClose(result, "c3Km2S2", 10.24, 6);
        expectNumberClose(result, "semiMajorAxisKm", -38925.82439453124, 6);
        expectNumberClose(result, "eccentricity", 1.1715570602260181, 6);
        expectNumberClose(result, "turnAngleDeg", 117.20310466538247, 6);
      },
    },
    {
      toolKey: "hyperbolic-trajectory",
      operation: "calculateEscapeVelocity",
      args: { gravitationalParameterKm3S2: 398600.4418, radiusKm: 6678 },
      assert: (result) => expectNumberClose(result, "escapeVelocityKms", 10.92598697211217, 6),
    },
    // Verification source: Curtis, Orbital Mechanics for Engineering Students,
    // state-vector to classical orbital elements worked example with mu = 398600 km^3/s^2.
    {
      toolKey: "orbital-elements",
      operation: "calculateOrbitalElementsFromStateVector",
      args: {
        gravitationalParameterKm3S2: 398600,
        positionKm: { x: -6045, y: -3490, z: 2500 },
        velocityKms: { x: -3.457, y: 6.618, z: 2.533 },
      },
      assert: (result) => {
        expectNumberClose(result, "semiMajorAxisKm", 8788.095117377654, 6);
        expectNumberClose(result, "eccentricity", 0.17121234628445342, 6);
        expectNumberClose(result, "inclinationDeg", 153.2492285182475, 6);
        expectNumberClose(result, "raanDeg", 255.27928533439618, 6);
        expectNumberClose(result, "argumentOfPeriapsisDeg", 20.068316650582467, 6);
        expectNumberClose(result, "trueAnomalyDeg", 28.445628306614996, 6);
      },
    },
    // Verification source: Skolnik, Radar Handbook, monostatic radar range equation.
    {
      toolKey: "radar-range",
      operation: "calculateRadarRange",
      args: { powerW: 1000, gainLinear: 1000, frequencyHz: 10e9, rcsM2: 1, minSignalW: 1e-13 },
      assert: (result) => {
        expectNumberClose(result, "wavelengthM", 0.0299792458, 10);
        expectNumberClose(result, "maxRangeM", 8203.571232019158, 6);
      },
    },
    // Verification source: Recommendation ITU-R P.525-5 for free-space basic transmission loss,
    // plus thermal noise density from kTB using the exact SI Boltzmann constant. Case: 1 km, 1000 MHz, 1 MHz bandwidth.
    {
      toolKey: "rf-link-budget",
      operation: "calculateRfLinkBudget",
      args: {
        distanceKm: 1,
        frequencyMHz: 1000,
        transmitPowerDbm: 30,
        transmitAntennaGainDbi: 3,
        receiveAntennaGainDbi: 2,
        systemLossDb: 1,
        bandwidthHz: 1_000_000,
        systemNoiseTemperatureK: 290,
        receiverNoiseFigureDb: 2,
        requiredCnDb: 10,
      },
      assert: (result) => {
        expectNumberClose(result, "freeSpacePathLossDb", 92.44778322188337, 6);
        expectNumberClose(result, "receivedPowerDbm", -58.44778322188337, 6);
        expectNumberClose(result, "noisePowerDbm", -111.97518719422811, 6);
        expectNumberClose(result, "carrierToNoiseDb", 53.52740397234474, 6);
        expectNumberClose(result, "linkMarginDb", 43.52740397234474, 6);
      },
    },
    // Verification source: Report ITU-R F.2323, parabolic dish gain relationship
    // G = 4 pi Ae / lambda^2 and typical aperture efficiency range. Case: 1.2 m, 12 GHz, eta = 0.55.
    {
      toolKey: "antenna-gain",
      operation: "calculateParabolicAntennaGain",
      args: { diameterM: 1.2, frequencyGHz: 12, apertureEfficiency: 0.55 },
      assert: (result) => {
        expectNumberClose(result, "gainDbi", 40.97746013217155, 6);
        expectNumberClose(result, "wavelengthM", 0.02498270483333333, 10);
        expectNumberClose(result, "effectiveApertureM2", 0.6220353454107791, 8);
      },
    },
    // Verification source: Balanis, Antenna Theory: Analysis and Design,
    // uniform linear array factor AF = sin(N psi / 2) / (N sin(psi / 2)).
    // Case: 8 elements, d = lambda/2, broadside steering has first null at sin(theta)=2/N.
    {
      toolKey: "antenna-array",
      operation: "calculateUniformLinearArray",
      args: {
        elementCount: 8,
        spacingWavelengths: 0.5,
        steeringAngleDeg: 0,
        sampleAnglesDeg: [0, 14.477512185929925, 30],
      },
      assert: (result) => {
        expectNumberClose(result, "progressivePhaseDeg", 0, 10);
        expectNumberClose(result, "approximateDirectivityDbi", 9.030899869919436, 10);
        expectNumberClose(result, "firstNullBeamwidthDeg", 28.64788975654116, 10);
        expectNumberClose(result, "halfPowerBeamwidthDeg", 12.691015162147735, 10);
        expect((result as { pattern: Array<{ normalizedField: number }> }).pattern[0]?.normalizedField).toBeCloseTo(
          1,
          10,
        );
        expect((result as { pattern: Array<{ normalizedField: number }> }).pattern[1]?.normalizedField).toBeCloseTo(
          0,
          10,
        );
      },
    },
    // Verification source: ITU-R P.676, P.838/P.618, and P.840 use specific attenuation in dB/km
    // integrated over path length; this case checks transparent slant-path summation and dB power transmission.
    {
      toolKey: "atmospheric-attenuation",
      operation: "calculateAtmosphericAttenuation",
      args: {
        pathLengthKm: 5,
        elevationAngleDeg: 30,
        oxygenSpecificAttenuationDbPerKm: 0.01,
        waterVaporSpecificAttenuationDbPerKm: 0.02,
        rainSpecificAttenuationDbPerKm: 0.15,
        cloudFogSpecificAttenuationDbPerKm: 0.03,
        miscellaneousLossDb: 0.5,
      },
      assert: (result) => {
        expectNumberClose(result, "slantFactor", 2, 10);
        expectNumberClose(result, "effectivePathLengthKm", 10, 10);
        expectNumberClose(result, "gaseousLossDb", 0.3, 10);
        expectNumberClose(result, "precipitationLossDb", 1.8, 10);
        expectNumberClose(result, "totalAttenuationDb", 2.6, 10);
        expectNumberClose(result, "powerTransmissionPercent", 54.95408738576245, 10);
      },
    },
    // Verification source: NASA Systems Engineering Handbook, mass properties budgeting practice:
    // subsystem current-best-estimate masses are summed, contingency/margin is added, and launch allocation margin is tracked.
    {
      toolKey: "payload-mass-budget",
      operation: "calculatePayloadMassBudget",
      args: {
        items: [
          { name: "Payload", category: "payload", dryMassKg: 100, contingencyPercent: 20 },
          { name: "Structure", category: "structure", dryMassKg: 50, contingencyPercent: 10 },
        ],
        propellantMassKg: 30,
        systemMarginPercent: 5,
        launchVehicleCapacityKg: 250,
      },
      assert: (result) => {
        expectNumberClose(result, "dryMassKg", 150, 10);
        expectNumberClose(result, "itemContingencyMassKg", 25, 10);
        expectNumberClose(result, "systemMarginKg", 8.75, 10);
        expectNumberClose(result, "totalWetMassKg", 213.75, 10);
        expectNumberClose(result, "launchMarginKg", 36.25, 10);
        expectNumberClose(result, "launchMarginPercent", 14.5, 10);
      },
    },
    // Verification source: NASA Systems Engineering Handbook and Space Mission Engineering power-budget practice:
    // orbital load energy is split across sunlight/eclipse, then corrected for distribution, storage efficiency,
    // depth of discharge, degradation, and margin.
    {
      toolKey: "power-energy-budget",
      operation: "calculatePowerEnergyBudget",
      args: {
        orbitPeriodMinutes: 95,
        sunlightMinutes: 60,
        eclipseMinutes: 35,
        averageLoadW: 120,
        peakLoadW: 180,
        distributionEfficiencyPercent: 90,
        batteryRoundTripEfficiencyPercent: 90,
        batteryDepthOfDischargePercent: 60,
        arrayDegradationPercent: 15,
        powerMarginPercent: 20,
      },
      assert: (result) => {
        expectNumberClose(result, "loadEnergyPerOrbitWh", 190, 10);
        expectNumberClose(result, "arrayRechargeEnergyWh", 86.41975308641975, 10);
        expectNumberClose(result, "requiredArrayPowerBolW", 310.239651416122, 10);
        expectNumberClose(result, "requiredBatteryCapacityWh", 129.62962962962962, 10);
      },
    },
    // Verification source: Ashby, Materials Selection in Mechanical Design, minimum-mass tension stiffness index E/rho.
    // For equal stiffness and length, relative mass is inversely proportional to E/rho.
    {
      toolKey: "material-index-explorer",
      operation: "calculateMaterialIndexExplorer",
      args: {
        objective: "tension-stiffness",
        materials: [
          { name: "Aluminum", densityKgM3: 2700, elasticModulusGpa: 70, yieldStrengthMpa: 300, costUsdPerKg: 5 },
          { name: "Steel", densityKgM3: 7850, elasticModulusGpa: 210, yieldStrengthMpa: 450, costUsdPerKg: 2 },
        ],
        lengthM: 1,
        axialLoadN: 10000,
        axialStiffnessNPerM: 20000000,
      },
      assert: (result) => {
        expect((result as { bestMaterialName: string }).bestMaterialName).toBe("Steel");
        expectNumberClose(
          (result as { rankedMaterials: unknown[] }).rankedMaterials[0],
          "specificStiffnessMNmPerKg",
          26.7515923566879,
          10,
        );
        expectNumberClose(
          (result as { rankedMaterials: unknown[] }).rankedMaterials[1],
          "relativeMassForObjective",
          1.0318471337579618,
          10,
        );
      },
    },
    // Verification source: NASA Cost Estimating Handbook fixed/recurring cost separation and Wright learning curve.
    // With a 100% learning rate, labor is constant per unit and total cost is direct arithmetic.
    {
      toolKey: "cost-analysis",
      operation: "calculateCostAnalysis",
      args: {
        quantity: 100,
        fixedToolingCostUsd: 25000,
        engineeringCostUsd: 12000,
        materialCostPerUnitUsd: 85,
        firstUnitLaborCostUsd: 180,
        learningRatePercent: 100,
        batchSetupCostUsd: 750,
        batchSize: 25,
        scrapRatePercent: 0,
        targetUnitPriceUsd: 650,
      },
      assert: (result) => {
        expectNumberClose(result, "fixedCostUsd", 37000, 10);
        expectNumberClose(result, "materialCostUsd", 8500, 10);
        expectNumberClose(result, "laborCostUsd", 18000, 10);
        expectNumberClose(result, "totalCostUsd", 66500, 10);
        expectNumberClose(result, "averageUnitCostUsd", 665, 10);
        expectNumberClose(result, "breakEvenQuantity", 106, 10);
      },
    },
    // Verification source: Shannon, C. E., "A Mathematical Theory of Communication", 1948,
    // Shannon-Hartley theorem C = B log2(1 + S/N). Case: B = 1 MHz, SNR = 10 dB = 10 linear.
    {
      toolKey: "shannon-capacity",
      operation: "calculateShannonCapacity",
      args: { bandwidthHz: 1_000_000, snrDb: 10 },
      assert: (result) => {
        expectNumberClose(result, "capacityBps", 3459431.6186372973, 6);
        expectNumberClose(result, "spectralEfficiencyBpsPerHz", 3.4594316186372973, 10);
        expectNumberClose(result, "requiredEbN0Db", 4.609952495212464, 6);
      },
    },
    // Verification source: NASA Goddard Space Flight Center, Imagine the Universe Doppler shift derivation,
    // low-speed frequency shift proportional to relative velocity. Case: 145.8 MHz carrier, 7.5 km/s closing.
    {
      toolKey: "doppler-shift",
      operation: "calculateDopplerShift",
      args: { transmitFrequencyHz: 145_800_000, radialVelocityMps: 7_500, closing: true },
      assert: (result) => {
        expectNumberClose(result, "frequencyShiftHz", 3647.5233809917927, 6);
        expectNumberClose(result, "receivedFrequencyMHz", 145.803647523381, 9);
        expectNumberClose(result, "fractionalShiftPpm", 25.017307139861405, 9);
      },
    },
    // Verification source: Friis, H. T., "Noise Figures of Radio Receivers", Proceedings of the IRE, 1944.
    // Three-stage cascade using F_total = F1 + (F2 - 1)/G1 + (F3 - 1)/(G1 G2).
    {
      toolKey: "noise-figure",
      operation: "calculateCascadedNoiseFigure",
      args: {
        stages: [
          { name: "LNA", noiseFigureDb: 1, gainDb: 15 },
          { name: "Filter", noiseFigureDb: 6, gainDb: 10 },
          { name: "Mixer", noiseFigureDb: 10, gainDb: 20 },
        ],
      },
      assert: (result) => {
        expectNumberClose(result, "totalNoiseFactor", 1.3816556753134155, 10);
        expectNumberClose(result, "totalNoiseFigureDb", 1.4039982527901644, 10);
        expectNumberClose(result, "equivalentNoiseTemperatureK", 110.68014584089049, 8);
      },
    },
    // Verification source: Balanis, Antenna Theory: Analysis and Design,
    // polarization loss factor for linear polarization mismatch PLF = cos^2(theta). Case: theta = 45 deg.
    {
      toolKey: "polarization-loss",
      operation: "calculateLinearPolarizationLoss",
      args: { mismatchAngleDeg: 45 },
      assert: (result) => {
        expectNumberClose(result, "polarizationLossFactor", 0.5, 10);
        expectNumberClose(result, "polarizationLossDb", 3.0102999566398116, 10);
        expectNumberClose(result, "receivedPowerFraction", 0.5, 10);
      },
    },
    // Verification source: Bate, Mueller, and White, Fundamentals of Astrodynamics,
    // impulsive plane-change equation delta-v = 2 v sin(delta-i / 2). Case: v = 7.5 km/s, angle = 60 deg.
    {
      toolKey: "plane-change-optimizer",
      operation: "calculatePlaneChangeDeltaV",
      args: { initialInclinationDeg: 0, finalInclinationDeg: 60, raanChangeDeg: 0, burnVelocityKms: 7.5 },
      assert: (result) => {
        expectNumberClose(result, "planeChangeAngleDeg", 60, 10);
        expectNumberClose(result, "deltaVKms", 7.5, 10);
        expectNumberClose(result, "deltaVMs", 7500, 10);
      },
    },
    // Verification source: Vallado, Fundamentals of Astrodynamics and Applications,
    // elliptical Kepler equation M = E - e sin(E) and true-anomaly conversion. Case: e = 0.1, M = 60 deg.
    {
      toolKey: "keplers-equation-solver",
      operation: "solveEllipticKepler",
      args: { eccentricity: 0.1, meanAnomalyDeg: 60 },
      assert: (result) => {
        expectNumberClose(result, "eccentricAnomalyDeg", 65.20123356670312, 10);
        expectNumberClose(result, "trueAnomalyDeg", 70.5236863801361, 10);
        expectNumberClose(result, "radiusOverSemiMajorAxis", 0.9580567461919058, 10);
      },
    },
    // Verification source: Vallado, Fundamentals of Astrodynamics and Applications,
    // secular J2 nodal regression equation. Case: 700 km altitude, e = 0.001, i = 98 deg.
    {
      toolKey: "raan-drift",
      operation: "calculateRaanDrift",
      args: { altitudeKm: 700, eccentricity: 0.001, inclinationDeg: 98 },
      assert: (result) => {
        expectNumberClose(result, "semiMajorAxisKm", 7078.137, 6);
        expectNumberClose(result, "orbitalPeriodMinutes", 98.77298451890734, 9);
        expectNumberClose(result, "raanRateDegPerDay", 0.9631695225607526, 10);
      },
    },
    // Verification source: Vallado, Fundamentals of Astrodynamics and Applications,
    // sun-synchronous orbit design by solving the J2 nodal precession equation for inclination.
    // Case: 705 km circular Earth orbit targeting 360 deg per tropical year.
    {
      toolKey: "sun-synchronous-orbit-designer",
      operation: "calculateSunSynchronousOrbit",
      args: { altitudeKm: 705, eccentricity: 0, targetRaanDriftDegPerDay: 0.9856473320990837 },
      assert: (result) => {
        expectNumberClose(result, "semiMajorAxisKm", 7083.137, 6);
        expectNumberClose(result, "inclinationDeg", 98.20838308916849, 9);
        expectNumberClose(result, "orbitalPeriodMinutes", 98.87766293830168, 9);
        expectNumberClose(result, "nodalPrecessionDegPerDay", 0.9856473320990837, 10);
      },
    },
    // Verification source: Roark's Formulas for Stress and Strain and Shigley's Mechanical Engineering Design,
    // Euler column buckling Pcr = pi^2 E I / (K L)^2. Case: E = 200 GPa, I = 8e-6 m^4, L = 3 m, K = 1.
    {
      toolKey: "column-buckling",
      operation: "calculateEulerBuckling",
      args: {
        elasticModulusGpa: 200,
        areaMomentOfInertiaM4: 0.000008,
        unsupportedLengthM: 3,
        effectiveLengthFactor: 1,
        axialLoadKn: 500,
      },
      assert: (result) => {
        expectNumberClose(result, "criticalLoadN", 1754596.3379714412, 4);
        expectNumberClose(result, "criticalLoadKn", 1754.5963379714412, 6);
        expectNumberClose(result, "marginOfSafety", 2.5091926759428826, 10);
      },
    },
    // Verification source: Roark's Formulas for Stress and Strain and Shigley's Mechanical Engineering Design,
    // simply supported beam with center load: R = P/2, Mmax = P L / 4, delta = P L^3 / (48 E I).
    // Case: P = 1000 N, L = 2 m, E = 200 GPa, I = 1e-6 m^4.
    {
      toolKey: "beam-bending-deflection",
      operation: "calculateBeamBendingDeflection",
      args: {
        loadCase: "center-point-load",
        elasticModulusGpa: 200,
        areaMomentOfInertiaM4: 0.000001,
        spanM: 2,
        pointLoadN: 1000,
      },
      assert: (result) => {
        expectNumberClose(result, "leftReactionN", 500, 10);
        expectNumberClose(result, "rightReactionN", 500, 10);
        expectNumberClose(result, "maxMomentNm", 500, 10);
        expectNumberClose(result, "maxDeflectionM", 0.0008333333333333334, 12);
        expectNumberClose(result, "maxDeflectionMm", 0.8333333333333334, 12);
      },
    },
    // Verification source: Roark's Formulas for Stress and Strain and Shigley's Mechanical Engineering Design,
    // circular shaft torsion: J = pi D^4 / 32, tau_max = T r / J, theta = T L / (G J).
    // Case: solid shaft, T = 500 N m, L = 1.2 m, G = 79 GPa, D = 0.05 m.
    {
      toolKey: "torsion",
      operation: "calculateCircularShaftTorsion",
      args: {
        sectionType: "solid-circular",
        torqueNm: 500,
        lengthM: 1.2,
        shearModulusGpa: 79,
        outerDiameterM: 0.05,
      },
      assert: (result) => {
        expectNumberClose(result, "polarMomentM4", 6.135923151542566e-7, 14);
        expectNumberClose(result, "maxShearStressMpa", 20.3718327157626, 10);
        expectNumberClose(result, "angleOfTwistRad", 0.012377822409577275, 12);
        expectNumberClose(result, "angleOfTwistDeg", 0.7091969836312288, 12);
      },
    },
    // Verification source: FAA MMPDS joint-analysis convention using average fastener shear
    // tau = P / (n Np pi d^2 / 4), bearing stress sigma_b = P / (n d t), and MS = allowable / applied - 1.
    // Case: P = 12 kN, n = 4, d = 6.35 mm, t = 3.2 mm, single shear.
    {
      toolKey: "fastener-shear-bearing",
      operation: "calculateFastenerShearBearing",
      args: {
        jointMode: "single-shear",
        appliedLoadN: 12000,
        fastenerCount: 4,
        fastenerDiameterM: 0.00635,
        plateThicknessM: 0.0032,
        shearAllowableMpa: 240,
        bearingAllowableMpa: 420,
      },
      assert: (result) => {
        expectNumberClose(result, "totalShearAreaM2", 0.00012667686977437442, 14);
        expectNumberClose(result, "bearingAreaM2", 0.00008128, 14);
        expectNumberClose(result, "shearStressMpa", 94.72921158671929, 10);
        expectNumberClose(result, "bearingStressMpa", 147.63779527559058, 10);
        expectNumberClose(result, "shearMarginOfSafety", 1.5335373954874885, 10);
      },
    },
    // Verification source: Peterson's Stress Concentration Factors and Roark's Formulas for Stress and Strain,
    // Kirsch solution for a circular hole in a wide plate under uniaxial tension gives Kt = 3.
    // Case: nominal stress = 100 MPa, circular hole radius = 10 mm.
    {
      toolKey: "stress-concentration-factor",
      operation: "calculateStressConcentration",
      args: { feature: "circular-hole-wide-plate", nominalStressMpa: 100, radiusM: 0.01 },
      assert: (result) => {
        expectNumberClose(result, "stressConcentrationFactor", 3, 10);
        expectNumberClose(result, "peakStressMpa", 300, 10);
        expectNumberClose(result, "stressIncreasePercent", 200, 10);
      },
    },
    // Verification source: FAA Metallic Materials Properties Development and Standardization (MMPDS)
    // structural margin convention MS = allowable / applied - 1. Case: allowable = 300 MPa, applied = 120 MPa.
    {
      toolKey: "safety-factor-margin",
      operation: "calculateSafetyFactor",
      args: { allowableStressMpa: 300, appliedStressMpa: 120 },
      assert: (result) => {
        expectNumberClose(result, "factorOfSafety", 2.5, 10);
        expectNumberClose(result, "marginOfSafety", 1.5, 10);
        expectNumberClose(result, "utilization", 0.4, 10);
      },
    },
    // Verification source: Roark's Formulas for Stress and Strain,
    // thin closed-cylinder pressure vessel stresses sigma_h = p r / t and sigma_l = p r / (2 t).
    {
      toolKey: "pressure-vessel-stress",
      operation: "calculateThinWallPressureStress",
      args: { shape: "cylinder", internalPressureMpa: 2, radiusM: 0.5, wallThicknessM: 0.005 },
      assert: (result) => {
        expectNumberClose(result, "hoopStressMpa", 200, 10);
        expectNumberClose(result, "longitudinalStressMpa", 100, 10);
        expectNumberClose(result, "radiusToThicknessRatio", 100, 10);
      },
    },
    // Verification source: Thomson and Dahleh, Theory of Vibration with Applications,
    // SDOF natural frequency omega_n = sqrt(k / m). Case: k = 20,000 N/m, m = 5 kg, zeta = 0.02.
    {
      toolKey: "natural-frequency",
      operation: "calculateSingleDofNaturalFrequency",
      args: { stiffnessNPerM: 20000, massKg: 5, dampingRatio: 0.02 },
      assert: (result) => {
        expectNumberClose(result, "naturalCircularFrequencyRadS", 63.245553203367585, 10);
        expectNumberClose(result, "naturalFrequencyHz", 10.065842420897408, 10);
        expectNumberClose(result, "dampedFrequencyHz", 10.063829051056105, 10);
      },
    },
    // Verification source: Haykin, Communication Systems, AM envelope modulation index
    // m = (Vmax - Vmin) / (Vmax + Vmin). Case: Vmax = 9, Vmin = 3 gives m = 0.5.
    {
      toolKey: "modulation-index",
      operation: "calculateModulationIndex",
      args: { mode: "am-envelope", maximumEnvelopeVoltage: 9, minimumEnvelopeVoltage: 3 },
      assert: (result) => {
        expectNumberClose(result, "modulationIndex", 0.5, 10);
        expectNumberClose(result, "modulationPercent", 50, 10);
        expectNumberClose(result, "totalPowerRatioToCarrier", 1.125, 10);
      },
    },
    // Verification source: Proakis, Digital Communications, coherent BPSK in AWGN
    // Pb = 0.5 erfc(sqrt(Eb/N0)). Case: Eb/N0 = 10 dB.
    {
      toolKey: "bit-error-rate",
      operation: "calculateBitErrorRate",
      args: { modulation: "bpsk", ebN0Db: 10 },
      assert: (result) => {
        expectNumberClose(result, "ebN0Linear", 10, 10);
        expectNumberClose(result, "bitErrorRate", 0.000003872108384139574, 12);
        expectNumberClose(result, "symbolErrorRate", 0.000003872108384139574, 12);
      },
    },
    // Verification source: ASPRS Manual of Photogrammetry,
    // nadir GSD relation GSD = H * pixel_size / focal_length. Case: H = 120 m, p = 2.4 um, f = 24 mm.
    {
      toolKey: "ground-sample-distance",
      operation: "calculateGroundSampleDistance",
      args: {
        altitudeM: 120,
        focalLengthMm: 24,
        pixelPitchMicrometers: 2.4,
        imageWidthPixels: 6000,
        imageHeightPixels: 4000,
      },
      assert: (result) => {
        expectNumberClose(result, "gsdCmPerPixel", 1.2, 10);
        expectNumberClose(result, "footprintWidthM", 72, 10);
        expectNumberClose(result, "footprintHeightM", 48, 10);
      },
    },
    // Verification source: ASPRS Manual of Photogrammetry and NASA Earthdata swath concepts:
    // nadir footprint follows image scale, and line/photo spacing follows requested side/front overlap.
    {
      toolKey: "survey-grid-mapping-planner",
      operation: "planSurveyGridMapping",
      args: {
        areaLengthM: 500,
        areaWidthM: 300,
        altitudeM: 120,
        sensorWidthMm: 13.2,
        sensorHeightMm: 8.8,
        focalLengthMm: 8.8,
        sideOverlapPercent: 70,
        frontOverlapPercent: 80,
        groundSpeedMps: 8,
        turnaroundAllowancePercent: 15,
      },
      assert: (result) => {
        expectNumberClose(result, "footprintWidthM", 180, 10);
        expectNumberClose(result, "lineSpacingM", 54, 10);
        expectNumberClose(result, "photoIntervalSeconds", 3, 10);
        expectNumberClose(result, "estimatedFlightTimeMinutes", 4.791666666666667, 10);
        expect((result as Record<string, unknown>).flightLineCount).toBe(4);
        expect((result as Record<string, unknown>).totalPhotoCount).toBe(68);
      },
    },
    // Verification source: FAA UAS battery endurance planning commonly uses
    // Wh = Ah * V and time = usable Wh / average W. Case: 5 Ah, 22.2 V, 20% reserve, 450 W.
    {
      toolKey: "drone-flight-time-estimator",
      operation: "estimateDroneFlightTime",
      args: { batteryCapacityAh: 5, nominalVoltageV: 22.2, reservePercent: 20, averagePowerW: 450 },
      assert: (result) => {
        expectNumberClose(result, "totalEnergyWh", 111, 10);
        expectNumberClose(result, "usableEnergyWh", 88.8, 10);
        expectNumberClose(result, "estimatedFlightTimeMinutes", 11.84, 10);
      },
    },
    // Verification source: FAA UAS battery endurance planning energy balance:
    // required Wh = P * t / usable fraction. Case: 450 W, 15 min, 22.2 V, 20% reserve.
    {
      toolKey: "battery-sizing-uav",
      operation: "sizeUavBattery",
      args: {
        averagePowerW: 450,
        targetFlightTimeMinutes: 15,
        nominalVoltageV: 22.2,
        reservePercent: 20,
        continuousCRating: 10,
      },
      assert: (result) => {
        expectNumberClose(result, "usableEnergyWh", 112.5, 10);
        expectNumberClose(result, "requiredPackEnergyWh", 140.625, 10);
        expectNumberClose(result, "requiredCapacityAh", 6.33445945945946, 10);
      },
    },
    // Verification source: Smith, Modern Lens Design, rectilinear FOV relation
    // FOV = 2 atan(sensor / (2f)). Case: 36 x 24 mm sensor, 50 mm lens, 1000 m range.
    {
      toolKey: "field-of-view",
      operation: "calculateFieldOfView",
      args: {
        focalLengthMm: 50,
        pixelPitchMicrometers: 6,
        imageWidthPixels: 6000,
        imageHeightPixels: 4000,
        targetDistanceM: 1000,
      },
      assert: (result) => {
        expectNumberClose(result, "horizontalFovDeg", 39.59775270904986, 10);
        expectNumberClose(result, "verticalFovDeg", 26.991466561591626, 10);
        expectNumberClose(result, "footprintWidthM", 720, 10);
      },
    },
    // Verification source: Berry and Burnell, The Handbook of Astronomical Image Processing,
    // pixel scale = 206.265 * pixel_um / focal_mm. Case: 4.8 um pixels, 800 mm focal length.
    {
      toolKey: "pixel-scale-sampling",
      operation: "calculatePixelScaleSampling",
      args: { pixelPitchMicrometers: 4.8, focalLengthMm: 800, seeingFwhmArcsec: 2.5 },
      assert: (result) => {
        expectNumberClose(result, "pixelScaleArcsecPerPixel", 1.2375888374825781, 10);
        expectNumberClose(result, "samplingPixelsPerFwhm", 2.020057004623067, 10);
        expectNumberClose(result, "nyquistFocalLengthMm", 792.056856, 6);
      },
    },
    // Verification source: Recommendation ITU-R P.525-5, free-space basic transmission loss.
    // The 1 km, 1000 MHz case gives about 92.45 dB from Lfs = 20 log10(4 pi d / lambda).
    {
      toolKey: "free-space-path-loss",
      operation: "calculateFreeSpacePathLoss",
      args: {
        distanceKm: 1,
        frequencyMHz: 1000,
        transmitPowerDbm: 30,
        transmitAntennaGainDbi: 0,
        receiveAntennaGainDbi: 0,
        systemLossDb: 0,
      },
      assert: (result) => {
        expectNumberClose(result, "pathLossDb", 92.44778322188337, 6);
        expectNumberClose(result, "receivedPowerDbm", -62.44778322188337, 6);
        expectNumberClose(result, "wavelengthM", 0.299792458, 9);
      },
    },
    // Verification source: FAA Pilot's Handbook of Aeronautical Knowledge, FAA-H-8083-25C,
    // turn performance example for a 120 kt aircraft at 30 degrees of bank giving about 2,215 ft turn radius.
    {
      toolKey: "coordinated-turn",
      operation: "calculateCoordinatedTurn",
      args: { trueAirspeedKt: 120, bankAngleDeg: 30 },
      assert: (result) => {
        expect(Math.abs(((result as Record<string, number>).turnRadiusFt ?? 0) - 2215)).toBeLessThan(10);
        expectNumberClose(result, "loadFactor", 1.1547005383792515, 6);
        expectNumberClose(result, "turnRateDegPerSecond", 5.2548863552574385, 6);
      },
    },
    // Verification source: Anderson, Introduction to Flight, dynamic pressure q = 1/2 rho V^2.
    // Case: rho = 1.225 kg/m^3 and V = 100 m/s gives q = 6,125 Pa.
    {
      toolKey: "dynamic-pressure",
      operation: "calculateDynamicPressure",
      args: { velocityMps: 100, densityKgM3: 1.225 },
      assert: (result) => {
        expectNumberClose(result, "dynamicPressurePa", 6125, 10);
        expectNumberClose(result, "dynamicPressureKpa", 6.125, 10);
        expectNumberClose(result, "dynamicPressurePsf", 127.92328467804454, 10);
        expectNumberClose(result, "densityRatioToSeaLevel", 1, 10);
        expectNumberClose(result, "equivalentAirspeedMps", 100, 10);
        expectNumberClose(result, "equivalentAirspeedKt", 194.38444924406048, 10);
      },
    },
    // Verification source: Anderson, Aircraft Performance and Design, parabolic polar CD = CD0 + K CL^2.
    // Points (CL, CD) = (0.2, 0.025) and (0.8, 0.055) imply CD0 = 0.023 and K = 0.05.
    {
      toolKey: "drag-polar-estimator",
      operation: "estimateDragPolar",
      args: {
        liftCoefficient1: 0.2,
        dragCoefficient1: 0.025,
        liftCoefficient2: 0.8,
        dragCoefficient2: 0.055,
        targetLiftCoefficient: 0.5,
      },
      assert: (result) => {
        expectNumberClose(result, "zeroLiftDragCoefficient", 0.023, 10);
        expectNumberClose(result, "inducedDragFactor", 0.05, 10);
        expectNumberClose(result, "targetDragCoefficient", 0.0355, 10);
      },
    },
    // Verification source: Schlichting, Boundary-Layer Theory, flat-plate Cf correlations
    // Cf_lam = 1.328/sqrt(Re), Cf_turb = 0.074/Re^0.2.
    {
      toolKey: "skin-friction-estimator",
      operation: "estimateSkinFriction",
      args: {
        reynoldsNumber: 10_000_000,
        turbulentFraction: 0.8,
        wettedAreaM2: 20,
        referenceAreaM2: 10,
        dynamicPressurePa: 5000,
      },
      assert: (result) => {
        expectNumberClose(result, "laminarCoefficient", 0.00041995047327036077, 12);
        expectNumberClose(result, "turbulentCoefficient", 0.002945993062095879, 12);
        expectNumberClose(result, "skinFrictionDragN", 244.07845443307755, 9);
      },
    },
    // Verification source: NACA Report 1135 isentropic flow relations for a perfect gas.
    // Case: M = 2, gamma = 1.4 gives T0/T = 1.8 and p0/p = 7.824449...
    {
      toolKey: "stagnation-temperature",
      operation: "calculateStagnationTemperature",
      args: { mach: 2, staticTemperatureK: 216.65, gamma: 1.4 },
      assert: (result) => {
        expectNumberClose(result, "stagnationTemperatureK", 389.97, 10);
        expectNumberClose(result, "temperatureRatio", 1.8, 10);
        expectNumberClose(result, "pressureRatio", 7.824449066867263, 10);
      },
    },
    // Verification source: FAA Pilot's Handbook of Aeronautical Knowledge / Bernoulli relation q = 1/2 rho V^2.
    // Case: q = 6,125 Pa and rho = 1.225 kg/m^3 gives 100 m/s.
    {
      toolKey: "pitot-static-airspeed",
      operation: "calculatePitotStaticAirspeed",
      args: { differentialPressurePa: 6125, densityKgM3: 1.225 },
      assert: (result) => {
        expectNumberClose(result, "indicatedAirspeedMps", 100, 10);
        expectNumberClose(result, "indicatedAirspeedKt", 194.38444924406048, 10);
      },
    },
    // Verification source: Mattingly, Elements of Propulsion, ideal Brayton-cycle isentropic compressor/turbine relations.
    {
      toolKey: "brayton-cycle-analyzer",
      operation: "analyzeIdealBraytonCycle",
      args: {
        compressorPressureRatio: 10,
        inletTemperatureK: 288.15,
        turbineInletTemperatureK: 1400,
        gamma: 1.4,
        specificHeatJkgK: 1004,
      },
      assert: (result) => {
        expectNumberClose(result, "compressorExitTemperatureK", 556.3305505777084, 9);
        expectNumberClose(result, "thermalEfficiency", 0.4820525320768788, 10);
        expectNumberClose(result, "netSpecificWorkJkg", 408319.7663072416, 6);
      },
    },
    // Verification source: NASA electric propulsion relation P = T ve / (2 eta), with ve = Isp g0.
    {
      toolKey: "electric-propulsion-sizing",
      operation: "sizeElectricPropulsion",
      args: { inputPowerW: 1000, efficiency: 0.6, specificImpulseS: 1500, burnDurationDays: 1 },
      assert: (result) => {
        expectNumberClose(result, "exhaustVelocityMps", 14709.974999999999, 9);
        expectNumberClose(result, "thrustN", 0.08157729703823427, 12);
        expectNumberClose(result, "propellantMassKg", 0.47914958822863, 10);
      },
    },
    // Verification source: Mattingly, Aircraft Engine Design, TSFC = fuel mass flow / thrust.
    {
      toolKey: "thrust-specific-fuel-consumption",
      operation: "calculateThrustSpecificFuelConsumption",
      args: { fuelMassFlowKgS: 0.5, thrustN: 10_000 },
      assert: (result) => {
        expectNumberClose(result, "tsfcKgPerNs", 0.00005, 12);
        expectNumberClose(result, "tsfcKgPerNh", 0.18, 12);
        expectNumberClose(result, "tsfcLbPerLbfH", 1.7651969939441585, 10);
      },
    },
    // Verification source: NASA TFAWS Aerothermodynamics Course, Sutton-Graves q = k sqrt(rho/Rn) V^3
    // with k = 1.7415e-4 for Earth air in SI units.
    {
      toolKey: "reentry-heating-corridor",
      operation: "estimateSuttonGravesHeating",
      args: { densityKgM3: 0.0001, velocityMps: 7800, noseRadiusM: 0.5 },
      assert: (result) => {
        expectNumberClose(result, "heatingRateWm2", 1168751.778356899, 6);
        expectNumberClose(result, "heatingRateMwM2", 1.168751778356899, 10);
        expectNumberClose(result, "heatingRateWcm2", 116.87517783568991, 10);
      },
    },
    // Verification source: Wertz, Space Mission Analysis and Design, circular-orbit eclipse geometry.
    // Case: 400 km circular Earth orbit at beta = 0 degrees gives about 36.1 minutes in eclipse.
    {
      toolKey: "eclipse-duration",
      operation: "calculateCircularOrbitEclipse",
      args: {
        orbitAltitudeKm: 400,
        betaAngleDeg: 0,
        bodyRadiusKm: 6378.137,
        gravitationalParameterKm3S2: 398600.4418,
      },
      assert: (result) => {
        expectNumberClose(result, "orbitalPeriodSeconds", 5553.624271252228, 7);
        expectNumberClose(result, "eclipseDurationMinutes", 36.10777846674009, 9);
        expectNumberClose(result, "eclipseFraction", 0.3900996182292887, 10);
      },
    },
    // Verification source: NOAA/ICAO spherical great-circle relation; one degree of longitude at the equator
    // with mean Earth radius 6371.0088 km gives 111.195080 km.
    {
      toolKey: "geodesic-distance-bearings",
      operation: "calculateGeodesicDistanceBearings",
      args: {
        startLatitudeDeg: 0,
        startLongitudeDeg: 0,
        endLatitudeDeg: 0,
        endLongitudeDeg: 1,
        earthRadiusKm: 6371.0088,
      },
      assert: (result) => {
        expectNumberClose(result, "centralAngleDeg", 1, 10);
        expectNumberClose(result, "distanceKm", 111.1950802335329, 10);
        expectNumberClose(result, "initialBearingDeg", 90, 10);
      },
    },
    // Verification source: small-angle optical tracking kinematics, angular rate omega = V_perp/R.
    {
      toolKey: "aircraft-tracking-rate",
      operation: "calculateAircraftTracking",
      args: { targetSpeedMps: 250, rangeM: 10_000, crossingAngleDeg: 90, maxBlurDeg: 0.1 },
      assert: (result) => {
        expectNumberClose(result, "angularRateRadS", 0.025, 12);
        expectNumberClose(result, "angularRateDegS", 1.432394487827058, 10);
        expectNumberClose(result, "maxExposureMilliseconds", 69.81317007977319, 9);
      },
    },
    // Verification source: the same transverse-velocity relation gives V_perp = 0 for motion directly along
    // the line of sight, so angular tracking creates no finite motion-blur exposure limit.
    {
      toolKey: "aircraft-tracking-rate",
      operation: "calculateAircraftTracking",
      args: { targetSpeedMps: 250, rangeM: 10_000, crossingAngleDeg: 180, maxBlurDeg: 0.1 },
      assert: (result) => {
        expectNumberClose(result, "transverseSpeedMps", 0, 12);
        expectNumberClose(result, "angularRateDegS", 0, 12);
        const values = result as Record<string, unknown>;
        expect(values.maxExposureSeconds).toBeNull();
        expect(values.maxExposureMilliseconds).toBeNull();
      },
    },
    // Verification source: Berry and Burnell, Handbook of Astronomical Image Processing,
    // pixel scale = 206.265 * pixel_um / focal_mm.
    {
      toolKey: "satellite-streak",
      operation: "calculateSatelliteStreak",
      args: {
        angularRateDegS: 0.25,
        exposureSeconds: 2,
        focalLengthMm: 800,
        pixelPitchMicrometers: 4.8,
        maxStreakPixels: 2,
      },
      assert: (result) => {
        expectNumberClose(result, "pixelScaleArcsecPerPixel", 1.23759, 10);
        expectNumberClose(result, "streakLengthPixels", 1454.4396771143918, 8);
        expectNumberClose(result, "maxExposureSeconds", 0.0027502, 10);
      },
    },
    // Verification source: Smith, Modern Optical Engineering, focal ratio F/D and telescope magnification F/f_e.
    {
      toolKey: "telescope-focal-length",
      operation: "calculateTelescopeFocalLength",
      args: { telescopeFocalLengthMm: 800, apertureMm: 100, eyepieceFocalLengthMm: 20, barlowFactor: 2 },
      assert: (result) => {
        expectNumberClose(result, "effectiveFocalLengthMm", 1600, 10);
        expectNumberClose(result, "focalRatio", 16, 10);
        expectNumberClose(result, "magnification", 80, 10);
      },
    },
    // Verification source: Shigley, Mechanical Engineering Design, Basquin relation sigma_a = sigma_f' (2N)^b.
    {
      toolKey: "fatigue-life-estimator",
      operation: "estimateBasquinFatigueLife",
      args: { stressAmplitudeMpa: 300, fatigueStrengthCoefficientMpa: 1000, fatigueStrengthExponent: -0.1 },
      assert: (result) => {
        expectNumberClose(result, "reversalsToFailure", 169350.87808430294, 7);
        expectNumberClose(result, "cyclesToFailure", 84675.43904215147, 7);
        expectNumberClose(result, "log10CyclesToFailure", 4.9277574571393945, 10);
      },
    },
    // Verification source: Bate, Mueller, and White, Fundamentals of Astrodynamics, vis-viva equation.
    // Case: 7000 km circular Earth orbit gives 7.546053 km/s.
    {
      toolKey: "vis-viva-equation",
      operation: "calculateVisVivaVelocity",
      args: { radiusKm: 7000, semiMajorAxisKm: 7000, gravitationalParameterKm3S2: 398600.4418 },
      assert: (result) => {
        expectNumberClose(result, "orbitalVelocityKms", 7.546053290107542, 10);
        expectNumberClose(result, "orbitalVelocityMs", 7546.053290107542, 7);
        expectNumberClose(result, "specificOrbitalEnergyKm2S2", -28.471460128571426, 10);
      },
    },
    // Verification source: Bate, Mueller, and White, patched conics Laplace sphere of influence,
    // r_SOI = a (m/M)^(2/5). Earth-Sun case is about 924,632 km.
    {
      toolKey: "sphere-of-influence",
      operation: "calculateSphereOfInfluence",
      args: { semiMajorAxisKm: 149597870.7, bodyMassKg: 5.9722e24, primaryMassKg: 1.9885e30 },
      assert: (result) => {
        expectNumberClose(result, "massRatio", 0.0000030033693738999247, 15);
        expectNumberClose(result, "sphereOfInfluenceRadiusKm", 924631.9821158939, 6);
      },
    },
    // Verification source: Murray and Dermott, Solar System Dynamics, Hill radius
    // r_H = a(1-e)(m/3M)^(1/3). Earth-Sun case is about 1.47 million km.
    {
      toolKey: "hill-sphere",
      operation: "calculateHillSphere",
      args: { semiMajorAxisKm: 149597870.7, eccentricity: 0.0167, bodyMassKg: 5.9722e24, primaryMassKg: 1.9885e30 },
      assert: (result) => {
        expectNumberClose(result, "hillRadiusKm", 1471546.3604481989, 6);
        expectNumberClose(result, "progradeStableOrbitLimitKm", 735773.1802240994, 6);
        expectNumberClose(result, "retrogradeStableOrbitLimitKm", 1030082.4523137391, 6);
      },
    },
    // Verification source: FAA Pilot's Handbook of Aeronautical Knowledge, wind components by trigonometric resolution.
    // Case: runway 090, wind from 120 at 20 kt gives 17.32 kt headwind and 10 kt crosswind from the right.
    {
      toolKey: "wind-components",
      operation: "calculateWindComponents",
      args: { runwayHeadingDeg: 90, windFromDeg: 120, windSpeedKt: 20 },
      assert: (result) => {
        expectNumberClose(result, "headwindComponentKt", 17.320508075688775, 10);
        expectNumberClose(result, "crosswindComponentKt", 10, 10);
        expect((result as Record<string, unknown>).crosswindDirection).toBe("from-right");
      },
    },
    // Verification source: NIST CODATA Stefan-Boltzmann constant and radiative balance P = epsilon sigma A T^4.
    {
      toolKey: "thermal-radiation-balance",
      operation: "calculateThermalRadiationBalance",
      args: { absorbedPowerW: 1000, radiatingAreaM2: 2, emissivity: 0.8 },
      assert: (result) => {
        expectNumberClose(result, "equilibriumTemperatureK", 324.01645798689157, 10);
        expectNumberClose(result, "equilibriumTemperatureC", 50.86645798689159, 10);
        expectNumberClose(result, "emittedFluxWm2", 500, 10);
      },
    },
    // Verification source: Anderson, _Introduction to Flight_; Raymer, _Aircraft Design: A Conceptual Approach_.
    {
      toolKey: "wing-loading-stall-speed",
      operation: "calculateWingLoadingStallSpeed",
      args: {
        aircraftMassKg: 1200,
        wingAreaM2: 16.2,
        densityKgM3: 1.225,
        maximumLiftCoefficient: 1.5,
        speedFactor: 1.3,
      },
      assert: (result) => {
        expectNumberClose(result, "stallSpeedMps", 28.118670167576298, 5);
        expectNumberClose(result, "wingLoadingNm2", 726.418518519, 5);
      },
    },
    // Verification source: Anderson, _Fundamentals of Aerodynamics_; Etkin and Reid, _Dynamics of Flight_.
    {
      toolKey: "finite-wing-lift-slope",
      operation: "calculateFiniteWingLiftSlope",
      args: { airfoilLiftSlopePerRad: 6.283185307179586, aspectRatio: 8, spanEfficiency: 0.8 },
      assert: (result) => {
        expectNumberClose(result, "liftSlopePerRad", 4.787188805470161, 5);
        expectNumberClose(result, "downwashFactor", 0.3125, 5);
      },
    },
    // Verification source: White, _Viscous Fluid Flow_; Schlichting, _Boundary-Layer Theory_.
    {
      toolKey: "boundary-layer-thickness",
      operation: "calculateBoundaryLayerThickness",
      args: { distanceFromLeadingEdgeM: 1.5, velocityMps: 60, densityKgM3: 1.225, dynamicViscosityPaS: 0.00001789 },
      assert: (result) => {
        expectNumberClose(result, "reynoldsNumberX", 6162660.70430408, 5);
        expectNumberClose(result, "turbulentThicknessM", 0.024341051297312833, 5);
      },
    },
    // Verification source: Anderson, _Modern Compressible Flow_; Abbott and von Doenhoff, _Theory of Wing Sections_.
    {
      toolKey: "prandtl-glauert-correction",
      operation: "calculatePrandtlGlauertCorrection",
      args: { mach: 0.72, incompressibleLiftCoefficient: 0.5, incompressiblePressureCoefficient: -0.6 },
      assert: (result) => {
        expectNumberClose(result, "beta", 0.693974062916, 5);
        expectNumberClose(result, "correctedLiftCoefficient", 0.720488848052, 5);
      },
    },
    // Verification source: FAA _Airplane Flying Handbook_; Anderson, _Introduction to Flight_.
    {
      toolKey: "aircraft-glide-range",
      operation: "calculateAircraftGlideRange",
      args: { altitudeM: 1500, liftToDragRatio: 12, glideSpeedMps: 38, windComponentMps: 0 },
      assert: (result) => {
        expectNumberClose(result, "glideRangeKm", 18, 5);
        expectNumberClose(result, "sinkRateMps", 3.16666666667, 5);
      },
    },
    // Verification source: Anderson, _Aircraft Performance and Design_; FAA pilot performance guidance.
    {
      toolKey: "service-ceiling-estimator",
      operation: "calculateServiceCeilingEstimator",
      args: { seaLevelRateOfClimbMps: 12, serviceCeilingRateMps: 0.508, climbRateLossPer1000m: 1.1 },
      assert: (result) => {
        expectNumberClose(result, "serviceCeilingM", 10447.2727273, 5);
        expectNumberClose(result, "absoluteCeilingM", 10909.0909091, 5);
      },
    },
    // Verification source: Leishman, _Principles of Helicopter Aerodynamics_; Johnson, _Helicopter Theory_.
    {
      toolKey: "actuator-disk-hover",
      operation: "calculateActuatorDiskHover",
      args: { thrustN: 120, rotorDiameterM: 1.2, densityKgM3: 1.225, figureOfMerit: 0.72 },
      assert: (result) => {
        expectNumberClose(result, "inducedVelocityMps", 6.580840942311151, 5);
        expectNumberClose(result, "actualPowerW", 1096.8068237185253, 5);
      },
    },
    // Verification source: Sutton and Biblarz, _Rocket Propulsion Elements_; NASA Glenn rocket thrust equations.
    {
      toolKey: "rocket-burn-time",
      operation: "calculateRocketBurnTime",
      args: { thrustN: 450000, specificImpulseS: 320, propellantMassKg: 90000 },
      assert: (result) => {
        expectNumberClose(result, "massFlowKgS", 143.39759245002116, 5);
        expectNumberClose(result, "burnTimeS", 627.6256, 5);
      },
    },
    // Verification source: Huzel and Huang, _Modern Engineering for Design of Liquid-Propellant Rocket Engines_; NASA SP-125.
    {
      toolKey: "turbopump-power-estimator",
      operation: "calculateTurbopumpPowerEstimator",
      args: { massFlowKgS: 25, pressureRiseMpa: 8, fluidDensityKgM3: 1000, pumpEfficiency: 0.68 },
      assert: (result) => {
        expectNumberClose(result, "hydraulicPowerW", 200000, 5);
        expectNumberClose(result, "shaftPowerW", 294117.647059, 5);
      },
    },
    // Verification source: Sutton and Biblarz, _Rocket Propulsion Elements_; NASA Glenn specific impulse definition.
    {
      toolKey: "effective-exhaust-velocity",
      operation: "calculateEffectiveExhaustVelocity",
      args: { specificImpulseS: 330, thrustN: 100000 },
      assert: (result) => {
        expectNumberClose(result, "effectiveExhaustVelocityMps", 3236.1945, 5);
        expectNumberClose(result, "massFlowKgS", 30.900491302361466, 5);
      },
    },
    // Verification source: Mattingly, _Elements of Propulsion_; NASA turbomachinery similarity parameters.
    {
      toolKey: "compressor-tip-speed",
      operation: "calculateCompressorTipSpeed",
      args: {
        rotorDiameterM: 0.45,
        rotationalSpeedRpm: 18000,
        inletTemperatureK: 288.15,
        gamma: 1.4,
        gasConstantJkgK: 287.05,
      },
      assert: (result) => {
        expectNumberClose(result, "tipSpeedMps", 424.115008235, 5);
        expectNumberClose(result, "tipMach", 1.2463256576912387, 5);
      },
    },
    // Verification source: Vallado, _Fundamentals of Astrodynamics and Applications_; Wertz, _Space Mission Engineering_.
    {
      toolKey: "launch-azimuth",
      operation: "calculateLaunchAzimuthCalculator",
      args: { launchLatitudeDeg: 28.5, targetInclinationDeg: 51.6 },
      assert: (result) => {
        expectNumberClose(result, "launchAzimuthDeg", 45.0248669010116, 5);
        expectNumberClose(result, "minimumInclinationDeg", 28.5, 5);
      },
    },
    // Verification source: Curtis, _Orbital Mechanics for Engineering Students_; Vallado, _Fundamentals of Astrodynamics and Applications_.
    {
      toolKey: "phasing-maneuver",
      operation: "calculatePhasingManeuverCalculator",
      args: { circularOrbitRadiusKm: 6778.137, desiredPhaseChangeDeg: 30, gravitationalParameterKm3S2: 398600.4418 },
      assert: (result) => {
        expectNumberClose(result, "phasingPeriodS", 6016.42629385658, 5);
        expectNumberClose(result, "totalDeltaVms", 393.4354028809395, 5);
      },
    },
    // Verification source: Wertz, _Space Mission Analysis and Design_; Vallado, _Fundamentals of Astrodynamics and Applications_.
    {
      toolKey: "ground-track-repeat-cycle",
      operation: "calculateGroundTrackRepeatCycle",
      args: { orbitalPeriodMinutes: 98.6, repeatDays: 3, siderealDaySeconds: 86164.0905 },
      assert: (result) => {
        expectNumberClose(result, "orbitsPerDay", 14.564585953346857, 5);
        expectNumberClose(result, "longitudeShiftPerOrbitDeg", 24.71748947434198, 5);
        expectNumberClose(result, "repeatErrorLongitudeDeg", 7.569537170953149, 5);
      },
    },
    // Verification source: Vallado, _Fundamentals of Astrodynamics and Applications_; NASA orbital debris engineering models.
    {
      toolKey: "orbital-drag-decay-estimator",
      operation: "calculateOrbitalDragDecayEstimator",
      args: {
        orbitRadiusKm: 6778.137,
        densityKgM3: 1e-11,
        dragCoefficient: 2.2,
        areaM2: 4,
        massKg: 500,
        gravitationalParameterKm3S2: 398600.4418,
      },
      assert: (result) => {
        expectNumberClose(result, "orbitalVelocityMps", 7668.55817541, 5);
        expectNumberClose(result, "orbitalPeriodS", 5553.624271252228, 5);
        expectNumberClose(result, "dragForceN", 0.0025874985175425047, 8);
        expectNumberClose(result, "decayRateMPerDay", 790.4064388043561, 5);
        expectNumberClose(result, "decayPerOrbitM", 50.805791466410994, 5);
        expectNumberClose(result, "ballisticCoefficientKgM2", 56.81818181818181, 5);
      },
    },
    // Verification source: Bate, Mueller, and White, _Fundamentals of Astrodynamics_; NASA interplanetary mission design conventions.
    {
      toolKey: "c3-energy",
      operation: "calculateC3EnergyCalculator",
      args: { characteristicEnergyKm2S2: 12, parkingOrbitRadiusKm: 6678.137, gravitationalParameterKm3S2: 398600.4418 },
      assert: (result) => {
        expectNumberClose(result, "hyperbolicExcessSpeedKms", 3.46410161514, 5);
        expectNumberClose(result, "circularSpeedKms", 7.725760232077136, 5);
        expectNumberClose(result, "escapeSpeedKms", 10.925874899846196, 5);
        expectNumberClose(result, "perigeeSpeedKms", 11.461882145925646, 5);
        expectNumberClose(result, "departureDeltaVms", 3736.1219138485094, 5);
        expectNumberClose(result, "parabolicEscapeDeltaVms", 3200.11466776906, 5);
        expectNumberClose(result, "c3EnergyDeltaVms", 536.0072460794498, 5);
      },
    },
    // Verification source: Roark's _Formulas for Stress and Strain_; Gere and Goodno, _Mechanics of Materials_.
    {
      toolKey: "thermal-stress",
      operation: "calculateThermalStressCalculator",
      args: {
        elasticModulusGpa: 70,
        thermalExpansionMicroPerK: 23,
        temperatureChangeK: 80,
        areaMm2: 250,
        constraintFactor: 1,
      },
      assert: (result) => {
        expectNumberClose(result, "freeThermalStrain", 0.00184, 8);
        expectNumberClose(result, "preventedThermalStrain", 0.00184, 8);
        expectNumberClose(result, "freeExpansionPerMeterMm", 1.84, 5);
        expectNumberClose(result, "thermalStressMpa", 128.8, 5);
        expectNumberClose(result, "thermalStressMagnitudeMpa", 128.8, 5);
        expectNumberClose(result, "thermalForceN", 32200, 5);
        expectNumberClose(result, "thermalForceMagnitudeN", 32200, 5);
        expect((result as Record<string, unknown>).stressSense).toBe("compression");
      },
    },
    // Verification source: Shigley, _Mechanical Engineering Design_; Bruhn, _Analysis and Design of Flight Vehicle Structures_.
    {
      toolKey: "von-mises-stress",
      operation: "calculateVonMisesStressCalculator",
      args: { sigmaXMpa: 120, sigmaYMpa: 40, tauXYMpa: 35, yieldStrengthMpa: 275 },
      assert: (result) => {
        expectNumberClose(result, "principalStress1Mpa", 133.15072906367325, 5);
        expectNumberClose(result, "principalStress2Mpa", 26.849270936326754, 5);
        expectNumberClose(result, "maxInPlaneShearMpa", 53.150729063673246, 5);
        expectNumberClose(result, "principalAngleDeg", 20.592962582854828, 5);
        expectNumberClose(result, "vonMisesStressMpa", 121.96310917650467, 5);
        expectNumberClose(result, "yieldUtilization", 0.4435022151872897, 5);
        expectNumberClose(result, "reserveToYieldMpa", 153.03689082349533, 5);
        expectNumberClose(result, "safetyFactor", 2.2547801696496665, 5);
        expectNumberClose(result, "marginOfSafety", 1.2547801696496665, 5);
        expect((result as Record<string, unknown>).yieldState).toBe("elastic-margin");
      },
    },
    // Verification source: NASA CR-145043 Appendix G.2.9 and Timoshenko/Gere plate-buckling form
    // sigma_cr = k*pi^2*E/[12(1-nu^2)]*(t/b)^2; long simply supported longitudinal compression uses k=4.
    {
      toolKey: "plate-buckling",
      operation: "calculatePlateBucklingCalculator",
      args: { bucklingCoefficient: 4, elasticModulusGpa: 70, poissonRatio: 0.33, thicknessMm: 2, plateWidthMm: 120 },
      assert: (result) => {
        expectNumberClose(result, "thicknessToWidthRatio", 0.016666666666666666, 8);
        expectNumberClose(result, "criticalStressMpa", 71.78729452946786, 5);
        expectNumberClose(result, "slendernessRatio", 60, 5);
        expectNumberClose(result, "plateFlexuralRigidityNm", 52.36973029588897, 5);
        expectNumberClose(result, "criticalLoadNPerMm", 143.5745890589357, 5);
        expectNumberClose(result, "criticalLoadNPerM", 143574.58905893567, 5);
        expect((result as Record<string, unknown>).coefficientInterpretation).toBe(
          "long simply supported plate in longitudinal compression",
        );
      },
    },
    // Verification source: Bruhn and Megson thin-wall beam shear-flow relation q=VQ/I and tau=q/t;
    // NASA NTRS CR-145043 uses the same shear-flow sign convention for multi-web wing structure analysis.
    {
      toolKey: "shear-flow",
      operation: "calculateShearFlowCalculator",
      args: { shearForceN: 12000, firstMomentAreaM3: 0.00008, secondMomentAreaM4: 0.000004, wallThicknessMm: 2.5 },
      assert: (result) => {
        expectNumberClose(result, "firstMomentToInertiaRatioPerM", 20, 5);
        expectNumberClose(result, "shearFlowNPerM", 240000, 5);
        expectNumberClose(result, "shearFlowMagnitudeNPerM", 240000, 5);
        expectNumberClose(result, "shearFlowNPerMm", 240, 5);
        expectNumberClose(result, "wallThicknessM", 0.0025, 8);
        expectNumberClose(result, "shearStressPa", 96000000, 5);
        expectNumberClose(result, "shearStressMpa", 96, 5);
        expectNumberClose(result, "shearStressMagnitudeMpa", 96, 5);
        expect((result as Record<string, unknown>).shearDirection).toBe("positive s-direction");
      },
    },
    // Verification source: Barrett, NASA RP-1228, _Fastener Design Manual_, loads-on-fastener-groups section;
    // equal circular group gives Fd=P/n and Fm=M*r/sum(r_i^2)=M/(n*r), then vector addition by fastener position.
    {
      toolKey: "rivet-group-load-distribution",
      operation: "calculateRivetGroupLoadDistribution",
      args: { appliedShearN: 8000, appliedMomentNm: 500, fastenerCount: 8, groupRadiusMm: 75 },
      assert: (result) => {
        expectNumberClose(result, "groupRadiusM", 0.075, 8);
        expectNumberClose(result, "sumRadiusSquaredM2", 0.045, 8);
        expectNumberClose(result, "directShearPerFastenerN", 1000, 5);
        expectNumberClose(result, "momentShearPerFastenerN", 833.333333333, 5);
        expectNumberClose(result, "resultantShearPerFastenerN", 1301.70827932, 5);
        expectNumberClose(result, "conservativeMaxShearPerFastenerN", 1833.333333333, 5);
        expectNumberClose(result, "minimumVectorShearPerFastenerN", 166.666666667, 5);
        expectNumberClose(result, "momentToDirectShearRatio", 0.833333333, 5);
        expectNumberClose(result, "loadEccentricityM", 0.0625, 8);
        expect((result as Record<string, unknown>).governingMode).toBe("direct-dominated");
        const samples = (result as Record<string, unknown>).fastenerLoadSamples as Array<Record<string, number>>;
        expect(samples).toHaveLength(8);
        expectNumberClose(samples[0], "resultantShearN", 1833.333333333, 5);
        expectNumberClose(samples[2], "resultantShearN", 1301.70827932, 5);
        expectNumberClose(samples[4], "resultantShearN", 166.666666667, 5);
      },
    },
    // Verification source: Ogata, _Modern Control Engineering_; Franklin, Powell, and Emami-Naeini, _Feedback Control of Dynamic Systems_.
    {
      toolKey: "second-order-response",
      operation: "calculateSecondOrderResponseCalculator",
      args: { naturalFrequencyRadS: 8, dampingRatio: 0.45, settlingBandPercent: 2 },
      assert: (result) => {
        expect((result as Record<string, unknown>).dampingRegime).toBe("underdamped");
        expectNumberClose(result, "dampedNaturalFrequencyRadS", 7.1442284397967, 5);
        expectNumberClose(result, "percentOvershoot", 20.534602842208866, 5);
        expectNumberClose(result, "peakTimeS", 0.43973854980471366, 5);
        expectNumberClose(result, "peakResponse", 1.2053460284220887, 5);
        expectNumberClose(result, "settlingTimeS", 1.0866730570633738, 5);
        expectNumberClose(result, "settlingBandFraction", 0.02, 8);
        expectNumberClose(result, "decayRatePerS", 3.6, 8);
        expectNumberClose(result, "timeConstantS", 0.2777777777777778, 8);
        expectNumberClose(result, "responseAtSettlingTime", 0.9881548665776727, 5);
        const samples = (result as Record<string, unknown>).responseSamples as Array<Record<string, number | null>>;
        expect(samples).toHaveLength(81);
        expectNumberClose(samples[0], "timeS", 0, 8);
        expectNumberClose(samples[0], "response", 0, 8);
        expectNumberClose(samples[80], "timeS", 1.9444444444444446, 5);
      },
    },
    // Verification source: Etkin and Reid, _Dynamics of Flight_; Barrowman/NASA model-rocket stability conventions.
    {
      toolKey: "static-margin",
      operation: "calculateStaticMarginCalculator",
      args: { centerOfGravityM: 2.15, neutralPointM: 2.42, referenceLengthM: 1.35 },
      assert: (result) => {
        expectNumberClose(result, "cgToNeutralPointM", 0.27, 8);
        expectNumberClose(result, "centerOfGravityReferenceLengths", 1.5925925925925926, 5);
        expectNumberClose(result, "neutralPointReferenceLengths", 1.7925925925925927, 5);
        expectNumberClose(result, "staticMargin", 0.2, 5);
        expectNumberClose(result, "staticMarginPercent", 20, 5);
        expect((result as Record<string, unknown>).isStaticallyStable).toBe(true);
        expect((result as Record<string, unknown>).stabilityState).toBe("stable");
      },
    },
    // Verification source: Wertz, _Spacecraft Attitude Determination and Control_; Wie, _Space Vehicle Dynamics and Control_.
    {
      toolKey: "reaction-wheel-sizing",
      operation: "calculateReactionWheelSizing",
      args: { controlTorqueNm: 0.08, torqueDurationS: 120, maximumWheelSpeedRpm: 5000, momentumMarginPercent: 25 },
      assert: (result) => {
        expectNumberClose(result, "angularImpulseNms", 9.6, 8);
        expectNumberClose(result, "momentumMarginFactor", 1.25, 8);
        expectNumberClose(result, "momentumMarginNms", 2.4, 8);
        expectNumberClose(result, "requiredMomentumNms", 12, 5);
        expectNumberClose(result, "wheelSpeedRadS", 523.5987755982989, 5);
        expectNumberClose(result, "requiredWheelInertiaKgM2", 0.0229183118052, 5);
        expectNumberClose(result, "storedEnergyJ", 3141.5926535897934, 5);
        expectNumberClose(result, "storedEnergyWh", 0.8726646259971649, 5);
        const samples = (result as Record<string, unknown>).momentumBuildSamples as Array<Record<string, number>>;
        expect(samples).toHaveLength(9);
        expectNumberClose(samples[0], "commandedMomentumNms", 0, 8);
        expectNumberClose(samples[8], "timeS", 120, 8);
        expectNumberClose(samples[8], "commandedMomentumNms", 9.6, 8);
      },
    },
    // Verification source: Hecht, _Optics_; Goodman, _Introduction to Fourier Optics_.
    {
      toolKey: "diffraction-resolution",
      operation: "calculateDiffractionResolutionCalculator",
      args: { wavelengthNm: 550, apertureDiameterMm: 100, rangeKm: 500 },
      assert: (result) => {
        expectNumberClose(result, "wavelengthM", 5.5e-7, 12);
        expectNumberClose(result, "apertureDiameterM", 0.1, 12);
        expectNumberClose(result, "rangeM", 500000, 8);
        expectNumberClose(result, "angularResolutionRad", 0.00000671, 12);
        expectNumberClose(result, "angularResolutionMicrorad", 6.71, 8);
        expectNumberClose(result, "angularResolutionArcsec", 1.3840368499180167, 5);
        expectNumberClose(result, "linearResolutionM", 3.355, 8);
        expectNumberClose(result, "spotDiameterM", 3.355, 5);
        expectNumberClose(result, "airyDiskDiameterM", 6.71, 8);
        expectNumberClose(result, "apertureWavelengthRatio", 181818.18181818182, 5);
      },
    },
  ];

  for (const testCase of verificationCases) {
    it(`verifies ${testCase.toolKey}:${testCase.operation}`, async () => {
      const result = await executeToolOperation(testCase.toolKey, testCase.operation, testCase.args);
      expectJsonSafeResult(result);
      testCase.assert(result);
    });
  }

  it("keeps valid boundary outputs JSON-serializable without undefined, NaN, or Infinity", async () => {
    // Verification source: NACA Report 1135 defines Mach angle only as sin^-1(1/M) for M >= 1
    // and A/A* as the ratio to the M=1 throat; at M=0 this implementation returns null for the singular value.
    const isentropicResult = await executeToolOperation("isentropic-flow", "calculateIsentropicFlow", {
      mach: 0,
      gamma: 1.4,
    });
    expectJsonSafeResult(isentropicResult);
    expect(isentropicResult).toMatchObject({ areaRatio: null, machAngle: null });

    // Verification source: linear polarization mismatch has PLF = cos^2(theta), so orthogonal 90 degree alignment
    // has zero coupled power and infinite loss; the finite API uses null for the unbounded dB quantities.
    const polarizationResult = await executeToolOperation("polarization-loss", "calculateLinearPolarizationLoss", {
      mismatchAngleDeg: 90,
    });
    expectJsonSafeResult(polarizationResult);
    expect(polarizationResult).toMatchObject({
      polarizationLossFactor: 0,
      polarizationLossDb: null,
      crossPolarIsolationDb: null,
      isOrthogonal: true,
    });

    // Verification source: Proakis, Digital Communications, coherent BPSK BER is 0.5 erfc(sqrt(Eb/N0)).
    // At very high Eb/N0 the double-precision value underflows, so the count is null instead of Infinity.
    const berResult = await executeToolOperation("bit-error-rate", "calculateBitErrorRate", {
      modulation: "bpsk",
      ebN0Db: 30,
    });
    expectJsonSafeResult(berResult);
    expect(berResult).toMatchObject({
      bitErrorRate: 0,
      requiredBitsForOneExpectedError: null,
      isBelowNumericalFloor: true,
    });

    const glideResult = await executeToolOperation("climb-descent-performance", "calculateGlidePerformance", {
      altitudeM: 1000,
      liftToDragRatio: 10,
    });
    expectJsonSafeResult(glideResult);
    expect(glideResult).toMatchObject({
      glideSpeedMps: null,
      sinkRateMps: null,
      sinkRateFpm: null,
      timeAloftSeconds: null,
      timeAloftMinutes: null,
    });

    const pathLossResult = await executeToolOperation("free-space-path-loss", "calculateFreeSpacePathLoss", {
      distanceKm: 1,
      frequencyMHz: 1000,
    });
    expectJsonSafeResult(pathLossResult);
    expect(pathLossResult).toMatchObject({
      receivedPowerDbm: null,
      receivedPowerW: null,
    });
  });

  const invalidCases: Array<{ toolKey: string; operation: string; args: Record<string, unknown> }> = [
    { toolKey: "unit-converter", operation: "convertUnit", args: { value: 10, fromUnit: "m", toUnit: "km" } },
    { toolKey: "unit-converter", operation: "getUnitsForCategory", args: { category: "Unknown" } },
    {
      toolKey: "astronomical-unit-converter",
      operation: "convertDistance",
      args: { value: -1, fromUnit: "AU", toUnit: "km" },
    },
    { toolKey: "coordinate-system-converter", operation: "llaToEcef", args: { latDeg: 100, lonDeg: 0, alt: 0 } },
    { toolKey: "coordinate-system-converter", operation: "ecefToLla", args: { x: "bad", y: 0, z: 0 } },
    { toolKey: "coordinate-system-converter", operation: "llaToUtm", args: { latDeg: 85, lonDeg: 0, alt: 0 } },
    {
      toolKey: "coordinate-system-converter",
      operation: "utmToLla",
      args: { zone: 0, hemisphere: "N", easting: 500000, northing: 0 },
    },
    { toolKey: "coordinate-system-converter", operation: "llaToMgrs", args: { latDeg: 0, lonDeg: 0, precision: 6 } },
    { toolKey: "coordinate-system-converter", operation: "mgrsToUtm", args: { mgrs: "31NAA123" } },
    {
      toolKey: "coordinate-system-converter",
      operation: "utmToMgrs",
      args: { zone: 31, hemisphere: "N", easting: 166021, northing: 0, precision: 6 },
    },
    { toolKey: "coordinate-system-converter", operation: "mgrsToLla", args: { mgrs: "BAD" } },
    { toolKey: "isa-atmosphere", operation: "calculateIsaFromAltitude", args: { altitudeMeters: -1 } },
    { toolKey: "isa-atmosphere", operation: "calculateIsaFromPressure", args: { pressurePa: 0 } },
    { toolKey: "isa-atmosphere", operation: "calculateIsaFromTemperature", args: { temperatureK: 0 } },
    {
      toolKey: "aircraft-weight-sizing",
      operation: "calculateAircraftWeight",
      args: {
        aircraftType: "commercial-airliner",
        missionType: "medium-range",
        takeoffWeight: -1,
        weightUnit: "kg",
        distanceUnit: "km",
      },
    },
    { toolKey: "aircraft-weight-sizing", operation: "getAircraftTypeOptions", args: { extra: true } },
    { toolKey: "aircraft-weight-sizing", operation: "getMissionTypeOptions", args: { extra: true } },
    {
      toolKey: "aircraft-performance-basics",
      operation: "calculateDragPolarPerformance",
      args: {
        weightN: 10000,
        wingAreaM2: 16.2,
        aspectRatio: 0,
        oswaldEfficiency: 0.8,
        zeroLiftDragCoefficient: 0.025,
        airDensityKgM3: 1.225,
      },
    },
    {
      toolKey: "aircraft-performance-basics",
      operation: "calculatePerformanceAtSpeed",
      args: {
        weightN: 10000,
        wingAreaM2: 16.2,
        aspectRatio: 7.32,
        oswaldEfficiency: 0.8,
        zeroLiftDragCoefficient: 0.025,
        airDensityKgM3: 1.225,
        trueAirspeedMps: 0,
      },
    },
    {
      toolKey: "aircraft-performance-basics",
      operation: "generatePerformanceCurve",
      args: {
        weightN: 10000,
        wingAreaM2: 16.2,
        aspectRatio: 7.32,
        oswaldEfficiency: 0.8,
        zeroLiftDragCoefficient: 0.025,
        airDensityKgM3: 1.225,
        minSpeedMps: 95,
        maxSpeedMps: 20,
        pointCount: 8,
      },
    },
    {
      toolKey: "range-endurance-analysis",
      operation: "calculateRangeEndurance",
      args: {
        initialWeight: 80000,
        finalWeight: 80000,
        cruiseSpeed: 230,
        specificFuelConsumption: 0.6,
        liftToDragRatio: 17,
      },
    },
    {
      toolKey: "range-endurance-analysis",
      operation: "calculateRequiredFuelFractionForRange",
      args: { targetRangeKm: -1, cruiseSpeed: 230, specificFuelConsumption: 0.6, liftToDragRatio: 17 },
    },
    {
      toolKey: "range-endurance-analysis",
      operation: "calculateRequiredFuelFractionForEndurance",
      args: { targetEnduranceHours: -1, specificFuelConsumption: 0.6, liftToDragRatio: 17 },
    },
    { toolKey: "mach-number", operation: "calculateMachNumber", args: { airspeedMS: -10, altitudeM: 0 } },
    { toolKey: "mach-number", operation: "calculateMachNumber", args: { airspeedMS: 300, altitudeM: 200000 } },
    { toolKey: "mach-number", operation: "calculateAirspeed", args: { machNumber: -1, altitudeM: 0 } },
    { toolKey: "mach-number", operation: "calculateAirspeed", args: { machNumber: 2, altitudeM: 200000 } },
    {
      toolKey: "reynolds-number",
      operation: "calculateReynoldsNumber",
      args: { velocity: 0, characteristicLength: 1, density: 1, dynamicViscosity: 1 },
    },
    {
      toolKey: "reynolds-number",
      operation: "calculateReynoldsNumberKinematic",
      args: { velocity: 0, characteristicLength: 1, kinematicViscosity: 1 },
    },
    {
      toolKey: "reynolds-number",
      operation: "calculateKinematicViscosity",
      args: { density: 0, dynamicViscosity: 1 },
    },
    {
      toolKey: "reynolds-number",
      operation: "calculateDynamicViscosity",
      args: { density: 1, kinematicViscosity: 0 },
    },
    { toolKey: "normal-shock", operation: "calculateNormalShock", args: { mach1: 1 } },
    { toolKey: "normal-shock", operation: "calculateFromPitotRatio", args: { pitotRatio: 1 } },
    { toolKey: "isentropic-flow", operation: "calculateIsentropicFlow", args: { mach: -1 } },
    { toolKey: "isentropic-flow", operation: "findMachFromPressureRatio", args: { pressureRatio: 2 } },
    { toolKey: "isentropic-flow", operation: "findMachFromAreaRatio", args: { areaRatio: 0.5 } },
    { toolKey: "isentropic-flow", operation: "findMachFromTemperatureRatio", args: { temperatureRatio: 2 } },
    {
      toolKey: "lift-drag",
      operation: "calculateLiftAndDrag",
      args: {
        velocity: 0,
        altitude: 0,
        angleOfAttack: 0,
        wingArea: 1,
        wingSpan: 1,
        aspectRatio: 1,
        airfoilType: "naca-2412",
      },
    },
    {
      toolKey: "lift-drag",
      operation: "calculateLiftDragCurve",
      args: {
        conditions: { velocity: 1, altitude: 0, wingArea: 1, wingSpan: 1, aspectRatio: 1, airfoilType: "naca-2412" },
        angleRange: { min: 0, max: 1, steps: 1 },
      },
    },
    { toolKey: "lift-drag", operation: "getAirfoilTypes", args: { extra: true } },
    {
      toolKey: "oblique-shock",
      operation: "calculateObliqueShock",
      args: { upstreamMach: 2, deflectionAngleDeg: 40, gamma: 1.4, solution: "weak" },
    },
    {
      toolKey: "oblique-shock",
      operation: "calculateMaxDeflectionAngle",
      args: { upstreamMach: 1, gamma: 1.4 },
    },
    {
      toolKey: "prandtl-meyer-expansion",
      operation: "calculatePrandtlMeyerFunction",
      args: { mach: 1, gamma: 1.4 },
    },
    {
      toolKey: "prandtl-meyer-expansion",
      operation: "calculateExpansionFan",
      args: { upstreamMach: 2, turnAngleDeg: -1, gamma: 1.4 },
    },
    {
      toolKey: "airfoil-generator-naca",
      operation: "generateNaca4Airfoil",
      args: { code: "241", pointCount: 11 },
    },
    {
      toolKey: "sphere-flow",
      operation: "calculateSphereFlow",
      args: { diameter: 0, velocity: 10, temperature: 293.15, fluidType: "air" },
    },
    { toolKey: "sphere-flow", operation: "calculateSphereDragCoefficient", args: { reynolds: 0 } },
    { toolKey: "sphere-flow", operation: "generateDragCoefficientTable", args: { extra: true } },
    {
      toolKey: "rocket-equation",
      operation: "calculateDeltaV",
      args: { initialMass: 100, finalMass: 100, specificImpulse: 300 },
    },
    {
      toolKey: "rocket-equation",
      operation: "calculateInitialMass",
      args: { finalMass: 0, deltaV: 1, specificImpulse: 300 },
    },
    {
      toolKey: "rocket-equation",
      operation: "calculateRequiredSpecificImpulse",
      args: { initialMass: 100, finalMass: 100, deltaV: 1 },
    },
    {
      toolKey: "propellant-mass-fraction",
      operation: "calculatePropellantMassFraction",
      args: { initialMassKg: 100, finalMassKg: 100 },
    },
    { toolKey: "thrust-to-weight-ratio", operation: "calculateTWR", args: { thrustN: 0, massKg: 1 } },
    { toolKey: "thrust-to-weight-ratio", operation: "calculateRequiredThrust", args: { twr: 0, massKg: 1 } },
    { toolKey: "thrust-to-weight-ratio", operation: "calculateMaximumMass", args: { thrustN: 1, twr: 0 } },
    { toolKey: "specific-impulse-converter", operation: "convertSpecificImpulse", args: { value: 0, unit: "seconds" } },
    { toolKey: "specific-impulse-converter", operation: "getCommonSpecificImpulseValues", args: { extra: true } },
    {
      toolKey: "propeller-performance-estimator",
      operation: "analyzePropellerPerformance",
      args: { flightSpeedMps: 35, rpm: 0, diameterM: 1.9, thrustN: 1200, shaftPowerW: 60000 },
    },
    {
      toolKey: "nozzle-design-cd",
      operation: "calculateIdealCdNozzle",
      args: {
        chamberPressurePa: 3500000,
        chamberTemperatureK: 3400,
        throatAreaM2: 0.01,
        exitMach: 1,
        ambientPressurePa: 101325,
      },
    },
    { toolKey: "circular-orbit", operation: "calculateOrbitalProperties", args: { altitudeKm: -1 } },
    {
      toolKey: "hohmann-transfer",
      operation: "calculateHohmannTransfer",
      args: { initialAltitudeKm: 500, finalAltitudeKm: 500 },
    },
    {
      toolKey: "bi-elliptic-transfer",
      operation: "calculateBiEllipticTransfer",
      args: { initialRadiusKm: 7000, finalRadiusKm: 105000, transferApoapsisRadiusKm: 105000 },
    },
    { toolKey: "delta-v-budget", operation: "calculateDeltaVBudget", args: { phases: [] } },
    { toolKey: "delta-v-budget", operation: "convertDeltaV", args: { value: 1, fromUnit: "bad", toUnit: "m/s" } },
    { toolKey: "delta-v-budget", operation: "getCommonDeltaVValues", args: { extra: true } },
    {
      toolKey: "hyperbolic-trajectory",
      operation: "calculateHyperbolicFlyby",
      args: {
        gravitationalParameterKm3S2: 398600.4418,
        periapsisRadiusKm: 6678,
        hyperbolicExcessVelocityKms: 0,
      },
    },
    {
      toolKey: "hyperbolic-trajectory",
      operation: "calculateEscapeVelocity",
      args: { gravitationalParameterKm3S2: 398600.4418, radiusKm: 0 },
    },
    {
      toolKey: "orbital-elements",
      operation: "calculateOrbitalElementsFromStateVector",
      args: {
        gravitationalParameterKm3S2: 398600,
        positionKm: { x: 7000, y: 0, z: 0 },
        velocityKms: { x: 1, y: 0, z: 0 },
      },
    },
    {
      toolKey: "radar-range",
      operation: "calculateRadarRange",
      args: { powerW: 0, gainLinear: 1, frequencyHz: 1, rcsM2: 1, minSignalW: 1 },
    },
    {
      toolKey: "antenna-gain",
      operation: "calculateParabolicAntennaGain",
      args: { diameterM: 1.2, frequencyGHz: 12, apertureEfficiency: 1.2 },
    },
    {
      toolKey: "shannon-capacity",
      operation: "calculateShannonCapacity",
      args: { bandwidthHz: 0, snrDb: 10 },
    },
    {
      toolKey: "doppler-shift",
      operation: "calculateDopplerShift",
      args: { transmitFrequencyHz: 145_800_000, radialVelocityMps: 3_000_000, closing: true },
    },
    {
      toolKey: "noise-figure",
      operation: "calculateCascadedNoiseFigure",
      args: { stages: [{ name: "Bad", noiseFigureDb: -1, gainDb: 10 }] },
    },
    {
      toolKey: "polarization-loss",
      operation: "calculateLinearPolarizationLoss",
      args: { mismatchAngleDeg: 120 },
    },
    {
      toolKey: "plane-change-optimizer",
      operation: "calculatePlaneChangeDeltaV",
      args: { initialInclinationDeg: -1, finalInclinationDeg: 60, raanChangeDeg: 0, burnVelocityKms: 7.5 },
    },
    {
      toolKey: "keplers-equation-solver",
      operation: "solveEllipticKepler",
      args: { eccentricity: 1, meanAnomalyDeg: 60 },
    },
    {
      toolKey: "raan-drift",
      operation: "calculateRaanDrift",
      args: { altitudeKm: 80, eccentricity: 0, inclinationDeg: 98 },
    },
    {
      toolKey: "sun-synchronous-orbit-designer",
      operation: "calculateSunSynchronousOrbit",
      args: { altitudeKm: 705, eccentricity: 0.4 },
    },
    {
      toolKey: "column-buckling",
      operation: "calculateEulerBuckling",
      args: {
        elasticModulusGpa: 200,
        areaMomentOfInertiaM4: 0,
        unsupportedLengthM: 3,
        effectiveLengthFactor: 1,
        axialLoadKn: 500,
      },
    },
    {
      toolKey: "beam-bending-deflection",
      operation: "calculateBeamBendingDeflection",
      args: {
        loadCase: "center-point-load",
        elasticModulusGpa: 200,
        areaMomentOfInertiaM4: 0.000001,
        spanM: 2,
        pointLoadN: 0,
      },
    },
    {
      toolKey: "torsion",
      operation: "calculateCircularShaftTorsion",
      args: {
        sectionType: "hollow-circular",
        torqueNm: 500,
        lengthM: 1.2,
        shearModulusGpa: 79,
        outerDiameterM: 0.05,
        innerDiameterM: 0.05,
      },
    },
    {
      toolKey: "fastener-shear-bearing",
      operation: "calculateFastenerShearBearing",
      args: {
        jointMode: "single-shear",
        appliedLoadN: 12000,
        fastenerCount: 4.5,
        fastenerDiameterM: 0.00635,
        plateThicknessM: 0.0032,
        shearAllowableMpa: 240,
        bearingAllowableMpa: 420,
      },
    },
    {
      toolKey: "stress-concentration-factor",
      operation: "calculateStressConcentration",
      args: {
        feature: "elliptical-hole-wide-plate",
        nominalStressMpa: 100,
        semiMajorAxisM: 0.005,
        semiMinorAxisM: 0.01,
      },
    },
    {
      toolKey: "safety-factor-margin",
      operation: "calculateSafetyFactor",
      args: { allowableStressMpa: 300, appliedStressMpa: 0 },
    },
    {
      toolKey: "pressure-vessel-stress",
      operation: "calculateThinWallPressureStress",
      args: { shape: "cylinder", internalPressureMpa: 2, radiusM: 0.5, wallThicknessM: 0.5 },
    },
    {
      toolKey: "natural-frequency",
      operation: "calculateSingleDofNaturalFrequency",
      args: { stiffnessNPerM: 0, massKg: 5, dampingRatio: 0.02 },
    },
    {
      toolKey: "modulation-index",
      operation: "calculateModulationIndex",
      args: { mode: "fm-carson", peakFrequencyDeviationHz: 75000, modulatingFrequencyHz: 0 },
    },
    {
      toolKey: "bit-error-rate",
      operation: "calculateBitErrorRate",
      args: { modulation: "bpsk", ebN0Db: 40 },
    },
    {
      toolKey: "ground-sample-distance",
      operation: "calculateGroundSampleDistance",
      args: {
        altitudeM: 120,
        focalLengthMm: 0,
        pixelPitchMicrometers: 2.4,
        imageWidthPixels: 6000,
        imageHeightPixels: 4000,
      },
    },
    {
      toolKey: "survey-grid-mapping-planner",
      operation: "planSurveyGridMapping",
      args: {
        areaLengthM: 500,
        areaWidthM: 300,
        altitudeM: 120,
        sensorWidthMm: 13.2,
        sensorHeightMm: 8.8,
        focalLengthMm: 8.8,
        sideOverlapPercent: 100,
        frontOverlapPercent: 80,
        groundSpeedMps: 8,
      },
    },
    {
      toolKey: "drone-flight-time-estimator",
      operation: "estimateDroneFlightTime",
      args: { batteryCapacityAh: 5, nominalVoltageV: 22.2, reservePercent: 95, averagePowerW: 450 },
    },
    {
      toolKey: "battery-sizing-uav",
      operation: "sizeUavBattery",
      args: {
        averagePowerW: 450,
        targetFlightTimeMinutes: 15,
        nominalVoltageV: 22.2,
        reservePercent: 95,
        continuousCRating: 10,
      },
    },
    {
      toolKey: "field-of-view",
      operation: "calculateFieldOfView",
      args: {
        focalLengthMm: 0,
        pixelPitchMicrometers: 6,
        imageWidthPixels: 6000,
        imageHeightPixels: 4000,
        targetDistanceM: 1000,
      },
    },
    {
      toolKey: "pixel-scale-sampling",
      operation: "calculatePixelScaleSampling",
      args: { pixelPitchMicrometers: 0, focalLengthMm: 800, seeingFwhmArcsec: 2.5 },
    },
    {
      toolKey: "free-space-path-loss",
      operation: "calculateFreeSpacePathLoss",
      args: { distanceKm: 0, frequencyMHz: 1000 },
    },
    {
      toolKey: "rf-link-budget",
      operation: "calculateRfLinkBudget",
      args: {
        distanceKm: 1,
        frequencyMHz: 1000,
        transmitPowerDbm: 30,
        transmitAntennaGainDbi: 3,
        receiveAntennaGainDbi: 2,
        bandwidthHz: 0,
      },
    },
    {
      toolKey: "antenna-array",
      operation: "calculateUniformLinearArray",
      args: { elementCount: 1, spacingWavelengths: 0.5 },
    },
    {
      toolKey: "atmospheric-attenuation",
      operation: "calculateAtmosphericAttenuation",
      args: { pathLengthKm: 5, elevationAngleDeg: 0 },
    },
    {
      toolKey: "payload-mass-budget",
      operation: "calculatePayloadMassBudget",
      args: { items: [] },
    },
    {
      toolKey: "power-energy-budget",
      operation: "calculatePowerEnergyBudget",
      args: { orbitPeriodMinutes: 95, sunlightMinutes: 60, eclipseMinutes: 40, averageLoadW: 120 },
    },
    {
      toolKey: "material-index-explorer",
      operation: "calculateMaterialIndexExplorer",
      args: { materials: [{ name: "Only one", densityKgM3: 2700, elasticModulusGpa: 70, yieldStrengthMpa: 300 }] },
    },
    {
      toolKey: "cost-analysis",
      operation: "calculateCostAnalysis",
      args: {
        quantity: 100,
        fixedToolingCostUsd: 25000,
        materialCostPerUnitUsd: 85,
        firstUnitLaborCostUsd: 180,
        scrapRatePercent: 100,
      },
    },
    {
      toolKey: "coordinated-turn",
      operation: "calculateCoordinatedTurn",
      args: { trueAirspeedKt: 120, bankAngleDeg: 0 },
    },
    {
      toolKey: "climb-descent-performance",
      operation: "calculateClimbPerformance",
      args: { thrustN: 12000, dragN: 8000, trueAirspeedMps: 0, weightN: 30000 },
    },
    {
      toolKey: "climb-descent-performance",
      operation: "calculateGlidePerformance",
      args: { altitudeM: 1000, liftToDragRatio: 0, glideSpeedMps: 40 },
    },
    {
      toolKey: "climb-descent-performance",
      operation: "calculateTimeToClimb",
      args: { altitudeGainM: 3000, rateOfClimbMps: 0 },
    },
    {
      toolKey: "performance-envelopes",
      operation: "calculateVnEnvelope",
      args: {
        stallSpeedMps: 50,
        positiveLimitLoadFactor: 3.8,
        negativeLimitLoadFactor: -1.52,
        designDiveSpeedMps: 90,
      },
    },
    {
      toolKey: "performance-envelopes",
      operation: "calculateStallSpeedForLoad",
      args: { stallSpeedMps: 50, loadFactor: 0 },
    },
    {
      toolKey: "takeoff-landing-distance",
      operation: "calculateTakeoffGroundRoll",
      args: { stallSpeedMps: 26, liftoffSpeedFactor: 1.2, averageAccelerationMps2: 0, safetyFactor: 1.15 },
    },
    {
      toolKey: "takeoff-landing-distance",
      operation: "calculateLandingGroundRoll",
      args: {
        stallSpeedMps: 24,
        approachSpeedFactor: 1.3,
        touchdownSpeedFactor: 0.9,
        averageDecelerationMps2: 0,
        safetyFactor: 1.67,
      },
    },
    {
      toolKey: "takeoff-landing-distance",
      operation: "calculateRunwayMargin",
      args: { availableRunwayM: 0, requiredRunwayM: 235.1379085714286 },
    },
    {
      toolKey: "e6b-flight-computer",
      operation: "calculateWindCorrection",
      args: { trueCourseDeg: 90, trueAirspeedKt: 20, windDirectionFromDeg: 180, windSpeedKt: 20 },
    },
    {
      toolKey: "e6b-flight-computer",
      operation: "calculateDensityAltitude",
      args: { pressureAltitudeFt: "bad", outsideAirTemperatureC: 20 },
    },
    {
      toolKey: "dynamic-pressure",
      operation: "calculateDynamicPressure",
      args: { velocityMps: 0, densityKgM3: 1.225 },
    },
    {
      toolKey: "drag-polar-estimator",
      operation: "estimateDragPolar",
      args: {
        liftCoefficient1: 0.5,
        dragCoefficient1: 0.03,
        liftCoefficient2: 0.5,
        dragCoefficient2: 0.04,
        targetLiftCoefficient: 0.6,
      },
    },
    {
      toolKey: "skin-friction-estimator",
      operation: "estimateSkinFriction",
      args: {
        reynoldsNumber: 10_000_000,
        turbulentFraction: 1.2,
        wettedAreaM2: 20,
        referenceAreaM2: 10,
        dynamicPressurePa: 5000,
      },
    },
    {
      toolKey: "stagnation-temperature",
      operation: "calculateStagnationTemperature",
      args: { mach: 2, staticTemperatureK: 216.65, gamma: 1 },
    },
    {
      toolKey: "pitot-static-airspeed",
      operation: "calculatePitotStaticAirspeed",
      args: { differentialPressurePa: -1, densityKgM3: 1.225 },
    },
    {
      toolKey: "brayton-cycle-analyzer",
      operation: "analyzeIdealBraytonCycle",
      args: {
        compressorPressureRatio: 1,
        inletTemperatureK: 288.15,
        turbineInletTemperatureK: 1400,
        gamma: 1.4,
        specificHeatJkgK: 1004,
      },
    },
    {
      toolKey: "electric-propulsion-sizing",
      operation: "sizeElectricPropulsion",
      args: { inputPowerW: 1000, efficiency: 1.2, specificImpulseS: 1500, burnDurationDays: 1 },
    },
    {
      toolKey: "thrust-specific-fuel-consumption",
      operation: "calculateThrustSpecificFuelConsumption",
      args: { fuelMassFlowKgS: 0, thrustN: 10_000 },
    },
    {
      toolKey: "reentry-heating-corridor",
      operation: "estimateSuttonGravesHeating",
      args: { densityKgM3: 0.0001, velocityMps: 7800, noseRadiusM: 0 },
    },
    {
      toolKey: "eclipse-duration",
      operation: "calculateCircularOrbitEclipse",
      args: {
        orbitAltitudeKm: -1,
        betaAngleDeg: 0,
        bodyRadiusKm: 6378.137,
        gravitationalParameterKm3S2: 398600.4418,
      },
    },
    {
      toolKey: "geodesic-distance-bearings",
      operation: "calculateGeodesicDistanceBearings",
      args: {
        startLatitudeDeg: 91,
        startLongitudeDeg: 0,
        endLatitudeDeg: 0,
        endLongitudeDeg: 1,
        earthRadiusKm: 6371.0088,
      },
    },
    {
      toolKey: "aircraft-tracking-rate",
      operation: "calculateAircraftTracking",
      args: { targetSpeedMps: 250, rangeM: 0, crossingAngleDeg: 90, maxBlurDeg: 0.1 },
    },
    {
      toolKey: "satellite-streak",
      operation: "calculateSatelliteStreak",
      args: {
        angularRateDegS: 0.25,
        exposureSeconds: 2,
        focalLengthMm: 800,
        pixelPitchMicrometers: 0,
        maxStreakPixels: 2,
      },
    },
    {
      toolKey: "telescope-focal-length",
      operation: "calculateTelescopeFocalLength",
      args: { telescopeFocalLengthMm: 800, apertureMm: 100, eyepieceFocalLengthMm: 0, barlowFactor: 2 },
    },
    {
      toolKey: "fatigue-life-estimator",
      operation: "estimateBasquinFatigueLife",
      args: { stressAmplitudeMpa: 1000, fatigueStrengthCoefficientMpa: 1000, fatigueStrengthExponent: -0.1 },
    },
    {
      toolKey: "vis-viva-equation",
      operation: "calculateVisVivaVelocity",
      args: { radiusKm: 0, semiMajorAxisKm: 7000, gravitationalParameterKm3S2: 398600.4418 },
    },
    {
      toolKey: "sphere-of-influence",
      operation: "calculateSphereOfInfluence",
      args: { semiMajorAxisKm: 149597870.7, bodyMassKg: 0, primaryMassKg: 1.9885e30 },
    },
    {
      toolKey: "hill-sphere",
      operation: "calculateHillSphere",
      args: { semiMajorAxisKm: 149597870.7, eccentricity: 1, bodyMassKg: 5.9722e24, primaryMassKg: 1.9885e30 },
    },
    {
      toolKey: "wind-components",
      operation: "calculateWindComponents",
      args: { runwayHeadingDeg: 360, windFromDeg: 120, windSpeedKt: 20 },
    },
    {
      toolKey: "thermal-radiation-balance",
      operation: "calculateThermalRadiationBalance",
      args: { absorbedPowerW: 1000, radiatingAreaM2: 2, emissivity: 0 },
    },
    {
      toolKey: "wing-loading-stall-speed",
      operation: "calculateWingLoadingStallSpeed",
      args: { aircraftMassKg: 1200, wingAreaM2: 0, densityKgM3: 1.225, maximumLiftCoefficient: 1.5, speedFactor: 1.3 },
    },
    {
      toolKey: "finite-wing-lift-slope",
      operation: "calculateFiniteWingLiftSlope",
      args: { airfoilLiftSlopePerRad: 6.28, aspectRatio: 8, spanEfficiency: 0 },
    },
    {
      toolKey: "boundary-layer-thickness",
      operation: "calculateBoundaryLayerThickness",
      args: { distanceFromLeadingEdgeM: 1.5, velocityMps: 60, densityKgM3: 1.225, dynamicViscosityPaS: 0 },
    },
    {
      toolKey: "prandtl-glauert-correction",
      operation: "calculatePrandtlGlauertCorrection",
      args: { mach: 1, incompressibleLiftCoefficient: 0.5, incompressiblePressureCoefficient: -0.6 },
    },
    {
      toolKey: "aircraft-glide-range",
      operation: "calculateAircraftGlideRange",
      args: { altitudeM: 1500, liftToDragRatio: 0, glideSpeedMps: 38, windComponentMps: 0 },
    },
    {
      toolKey: "service-ceiling-estimator",
      operation: "calculateServiceCeilingEstimator",
      args: { seaLevelRateOfClimbMps: 12, serviceCeilingRateMps: 12, climbRateLossPer1000m: 1.1 },
    },
    {
      toolKey: "actuator-disk-hover",
      operation: "calculateActuatorDiskHover",
      args: { thrustN: 120, rotorDiameterM: 1.2, densityKgM3: 1.225, figureOfMerit: 0 },
    },
    {
      toolKey: "rocket-burn-time",
      operation: "calculateRocketBurnTime",
      args: { thrustN: 450000, specificImpulseS: 0, propellantMassKg: 90000 },
    },
    {
      toolKey: "turbopump-power-estimator",
      operation: "calculateTurbopumpPowerEstimator",
      args: { massFlowKgS: 25, pressureRiseMpa: 8, fluidDensityKgM3: 1000, pumpEfficiency: 0 },
    },
    {
      toolKey: "effective-exhaust-velocity",
      operation: "calculateEffectiveExhaustVelocity",
      args: { specificImpulseS: 0, thrustN: 100000 },
    },
    {
      toolKey: "compressor-tip-speed",
      operation: "calculateCompressorTipSpeed",
      args: {
        rotorDiameterM: 0,
        rotationalSpeedRpm: 18000,
        inletTemperatureK: 288.15,
        gamma: 1.4,
        gasConstantJkgK: 287.05,
      },
    },
    {
      toolKey: "launch-azimuth",
      operation: "calculateLaunchAzimuthCalculator",
      args: { launchLatitudeDeg: 91, targetInclinationDeg: 51.6 },
    },
    {
      toolKey: "phasing-maneuver",
      operation: "calculatePhasingManeuverCalculator",
      args: { circularOrbitRadiusKm: 6778.137, desiredPhaseChangeDeg: 0, gravitationalParameterKm3S2: 398600.4418 },
    },
    {
      toolKey: "phasing-maneuver",
      operation: "calculatePhasingManeuverCalculator",
      args: { circularOrbitRadiusKm: 6778.137, desiredPhaseChangeDeg: -240, gravitationalParameterKm3S2: 398600.4418 },
    },
    {
      toolKey: "ground-track-repeat-cycle",
      operation: "calculateGroundTrackRepeatCycle",
      args: { orbitalPeriodMinutes: 0, repeatDays: 3, siderealDaySeconds: 86164.0905 },
    },
    {
      toolKey: "orbital-drag-decay-estimator",
      operation: "calculateOrbitalDragDecayEstimator",
      args: {
        orbitRadiusKm: 6778.137,
        densityKgM3: 0,
        dragCoefficient: 2.2,
        areaM2: 4,
        massKg: 500,
        gravitationalParameterKm3S2: 398600.4418,
      },
    },
    {
      toolKey: "c3-energy",
      operation: "calculateC3EnergyCalculator",
      args: { characteristicEnergyKm2S2: -1, parkingOrbitRadiusKm: 6678.137, gravitationalParameterKm3S2: 398600.4418 },
    },
    {
      toolKey: "thermal-stress",
      operation: "calculateThermalStressCalculator",
      args: {
        elasticModulusGpa: 70,
        thermalExpansionMicroPerK: 23,
        temperatureChangeK: 80,
        areaMm2: 250,
        constraintFactor: 1.2,
      },
    },
    {
      toolKey: "von-mises-stress",
      operation: "calculateVonMisesStressCalculator",
      args: { sigmaXMpa: 120, sigmaYMpa: 40, tauXYMpa: 35, yieldStrengthMpa: 0 },
    },
    {
      toolKey: "plate-buckling",
      operation: "calculatePlateBucklingCalculator",
      args: { bucklingCoefficient: 4, elasticModulusGpa: 70, poissonRatio: 0.5, thicknessMm: 2, plateWidthMm: 120 },
    },
    {
      toolKey: "shear-flow",
      operation: "calculateShearFlowCalculator",
      args: { shearForceN: 12000, firstMomentAreaM3: 0.00008, secondMomentAreaM4: 0, wallThicknessMm: 2.5 },
    },
    {
      toolKey: "rivet-group-load-distribution",
      operation: "calculateRivetGroupLoadDistribution",
      args: { appliedShearN: 8000, appliedMomentNm: 500, fastenerCount: 1, groupRadiusMm: 75 },
    },
    {
      toolKey: "second-order-response",
      operation: "calculateSecondOrderResponseCalculator",
      args: { naturalFrequencyRadS: 8, dampingRatio: 0, settlingBandPercent: 2 },
    },
    {
      toolKey: "static-margin",
      operation: "calculateStaticMarginCalculator",
      args: { centerOfGravityM: 2.15, neutralPointM: 2.42, referenceLengthM: 0 },
    },
    {
      toolKey: "reaction-wheel-sizing",
      operation: "calculateReactionWheelSizing",
      args: { controlTorqueNm: 0.08, torqueDurationS: 120, maximumWheelSpeedRpm: 0, momentumMarginPercent: 25 },
    },
    {
      toolKey: "diffraction-resolution",
      operation: "calculateDiffractionResolutionCalculator",
      args: { wavelengthNm: 550, apertureDiameterMm: 0, rangeKm: 500 },
    },
  ];

  for (const testCase of invalidCases) {
    it(`returns validation/execution error for ${testCase.toolKey}:${testCase.operation}`, async () => {
      await expect(executeToolOperation(testCase.toolKey, testCase.operation, testCase.args)).rejects.toBeInstanceOf(
        ToolOperationsError,
      );
    });
  }

  it("rejects non-callable tools", async () => {
    await expect(executeToolOperation("scientific-calculator", "anything", {})).rejects.toMatchObject({
      code: "TOOL_NOT_CALLABLE",
    });
  });
});
