"use client";

import { useState, useRef, useEffect } from "react";
import type { HohmannResult } from "@packages/backend/tools/logic/hohmann-transfer";

interface InteractiveTransferProps {
  result: HohmannResult;
  width?: number;
  height?: number;
}

interface OrbitPoint {
  x: number;
  y: number;
  angle: number; // radians
  distance: number; // km
}

interface HohmannDetailPoint {
  type: "initial" | "transfer" | "final" | "burn1" | "burn2";
  position: "periapsis" | "apoapsis" | "orbit";
  distance: number; // km from center
  velocity: number; // km/s
  angle?: number; // radians
  deltaV?: number; // m/s (for burns)
  burnDescription?: string; // description of the burn
}

// Earth radius in km for scale
const EARTH_RADIUS_KM = 6371;
// Detection radius in pixels for interactive elements
const DETECTION_RADIUS_PX = 25;
const TOOLTIP_WIDTH = 220;
const TOOLTIP_HEIGHT = 170;
const TOOLTIP_PADDING = 12;

function scaleDistance(dimensions: { width: number; height: number }, distance: number, maxDistance: number): number {
  const canvasRadius = (Math.min(dimensions.width, dimensions.height) / 2) * 0.85;
  return (distance / maxDistance) * canvasRadius;
}

function polarToCartesian(
  dimensions: { width: number; height: number },
  distance: number,
  angle: number,
): { x: number; y: number } {
  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;
  return {
    x: centerX + distance * Math.cos(angle),
    y: centerY - distance * Math.sin(angle),
  };
}

function generateOrbitPoints(
  dimensions: { width: number; height: number },
  radiusKm: number,
  maxRadiusKm: number,
): OrbitPoint[] {
  const points: OrbitPoint[] = [];
  const steps = 100;
  const scaledRadius = scaleDistance(dimensions, radiusKm, maxRadiusKm);

  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const { x, y } = polarToCartesian(dimensions, scaledRadius, angle);
    points.push({ x, y, angle, distance: radiusKm });
  }

  return points;
}

function generateTransferPoints(
  dimensions: { width: number; height: number },
  initialRadiusKm: number,
  finalRadiusKm: number,
  maxRadiusKm: number,
): OrbitPoint[] {
  const points: OrbitPoint[] = [];
  const steps = 100;
  const semiMajor = (initialRadiusKm + finalRadiusKm) / 2;
  const c = semiMajor - Math.min(initialRadiusKm, finalRadiusKm);
  const e = c / semiMajor;

  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI;
    const distance = (semiMajor * (1 - e * e)) / (1 + e * Math.cos(angle));
    const scaledDistance = scaleDistance(dimensions, distance, maxRadiusKm);
    const displayAngle = initialRadiusKm < finalRadiusKm ? angle : angle + Math.PI;
    const { x, y } = polarToCartesian(dimensions, scaledDistance, displayAngle);

    points.push({ x, y, angle: displayAngle, distance });
  }

  return points;
}

const InteractiveTransfer = ({ result, width = 500, height = 500 }: InteractiveTransferProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width, height });
  const [dragAngle, setDragAngle] = useState<number | null>(null);
  const [activeOrbit, setActiveOrbit] = useState<"initial" | "transfer" | "final" | null>(null);
  const [activePoint, setActivePoint] = useState<HohmannDetailPoint | null>(null);
  const [activePixel, setActivePixel] = useState<{ x: number; y: number } | null>(null);
  const [isTooltipPinned, setIsTooltipPinned] = useState(false);

  // Handle resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { width: containerWidth } = containerRef.current.getBoundingClientRect();
        const newSize = Math.min(containerWidth, height);
        setDimensions({ width: newSize, height: newSize });
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, [height]);

  // Render the orbits
  useEffect(() => {
    if (!canvasRef.current || !result) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * pixelRatio;
    canvas.height = dimensions.height * pixelRatio;
    canvas.style.width = `${dimensions.width}px`;
    canvas.style.height = `${dimensions.height}px`;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    // Clear canvas
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;

    // Determine the maximum radius for scaling
    const maxRadiusKm = Math.max(result.initialRadiusM / 1000, result.finalRadiusM / 1000);

    // Draw Earth
    const earthRadiusScaled = scaleDistance(dimensions, EARTH_RADIUS_KM, maxRadiusKm);
    ctx.beginPath();
    ctx.arc(centerX, centerY, earthRadiusScaled, 0, Math.PI * 2);
    const earthGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, earthRadiusScaled);
    earthGradient.addColorStop(0, "#2E86C1");
    earthGradient.addColorStop(1, "#1A5276");
    ctx.fillStyle = earthGradient;
    ctx.fill();

    // Draw grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const gridRadius = earthRadiusScaled + (maxRadiusKm - EARTH_RADIUS_KM) * (i / 4);
      ctx.beginPath();
      ctx.arc(centerX, centerY, scaleDistance(dimensions, gridRadius, maxRadiusKm), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Generate orbit points
    const initialOrbitPoints = generateOrbitPoints(dimensions, result.initialRadiusM / 1000, maxRadiusKm);
    const finalOrbitPoints = generateOrbitPoints(dimensions, result.finalRadiusM / 1000, maxRadiusKm);
    const transferOrbitPoints = generateTransferPoints(
      dimensions,
      result.initialRadiusM / 1000,
      result.finalRadiusM / 1000,
      maxRadiusKm,
    );

    // Draw initial orbit
    ctx.beginPath();
    ctx.strokeStyle = "#9D6EC1";
    ctx.lineWidth = 2;
    initialOrbitPoints.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.closePath();
    ctx.stroke();

    // Draw final orbit
    ctx.beginPath();
    ctx.strokeStyle = "#2ECC71";
    ctx.lineWidth = 2;
    finalOrbitPoints.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.closePath();
    ctx.stroke();

    // Draw transfer orbit
    ctx.beginPath();
    ctx.strokeStyle = "#E74C3C";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 3]);
    transferOrbitPoints.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw burn points
    // First burn (at initial orbit periapsis)
    const burn1Angle = 0; // Start of transfer
    const burn1Point = polarToCartesian(
      dimensions,
      scaleDistance(dimensions, result.initialRadiusM / 1000, maxRadiusKm),
      burn1Angle,
    );

    // Second burn (at final orbit apoapsis)
    const burn2Angle = Math.PI; // End of transfer
    const burn2Point = polarToCartesian(
      dimensions,
      scaleDistance(dimensions, result.finalRadiusM / 1000, maxRadiusKm),
      burn2Angle,
    );

    // Draw lines connecting the orbits
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1;
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(burn1Point.x, burn1Point.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1;
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(burn2Point.x, burn2Point.y);
    ctx.stroke();

    // Enhanced burn points with better visibility
    // First burn
    // Draw glow effect
    const burnGlowRadius = 12;
    const gradient1 = ctx.createRadialGradient(
      burn1Point.x,
      burn1Point.y,
      0,
      burn1Point.x,
      burn1Point.y,
      burnGlowRadius,
    );
    gradient1.addColorStop(0, "rgba(255, 196, 0, 0.8)");
    gradient1.addColorStop(0.7, "rgba(255, 196, 0, 0.3)");
    gradient1.addColorStop(1, "rgba(255, 196, 0, 0)");

    ctx.beginPath();
    ctx.fillStyle = gradient1;
    ctx.arc(burn1Point.x, burn1Point.y, burnGlowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Draw burn point
    ctx.beginPath();
    ctx.fillStyle = "#FFCC00";
    ctx.arc(burn1Point.x, burn1Point.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Add a "1" label to indicate first burn
    ctx.font = "bold 10px Arial";
    ctx.fillStyle = "black";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("1", burn1Point.x, burn1Point.y);

    // Second burn
    // Draw glow effect
    const gradient2 = ctx.createRadialGradient(
      burn2Point.x,
      burn2Point.y,
      0,
      burn2Point.x,
      burn2Point.y,
      burnGlowRadius,
    );
    gradient2.addColorStop(0, "rgba(255, 196, 0, 0.8)");
    gradient2.addColorStop(0.7, "rgba(255, 196, 0, 0.3)");
    gradient2.addColorStop(1, "rgba(255, 196, 0, 0)");

    ctx.beginPath();
    ctx.fillStyle = gradient2;
    ctx.arc(burn2Point.x, burn2Point.y, burnGlowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Draw burn point
    ctx.beginPath();
    ctx.fillStyle = "#FFCC00";
    ctx.arc(burn2Point.x, burn2Point.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Add a "2" label to indicate second burn
    ctx.font = "bold 10px Arial";
    ctx.fillStyle = "black";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("2", burn2Point.x, burn2Point.y);

    // Draw current position if applicable
    if (dragAngle !== null && activeOrbit !== null) {
      const initialRadius = result.initialRadiusM / 1000;
      const finalRadius = result.finalRadiusM / 1000;

      // Determine which orbit we're showing
      let currentRadius: number;
      const normalizedAngle = ((dragAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

      if (activeOrbit === "initial") {
        currentRadius = initialRadius;
      } else if (activeOrbit === "final") {
        currentRadius = finalRadius;
      } else {
        // Transfer orbit
        // Calculate position on transfer orbit

        // First determine if the angle is valid for the transfer orbit
        // For going up, we use angles 0-180 degrees (0-π radians)
        // For going down, we use angles 180-360 degrees (π-2π radians)
        let angleInTransfer = normalizedAngle;

        if (initialRadius < finalRadius) {
          // Going up - use top half of ellipse
          angleInTransfer = normalizedAngle;
        } else {
          // Going down - use bottom half of ellipse
          // Convert to 0-π range for calculations
          angleInTransfer = normalizedAngle - Math.PI;
        }

        const semiMajor = (initialRadius + finalRadius) / 2;
        const e = 1 - Math.min(initialRadius, finalRadius) / semiMajor;

        // For the radius calculation, we always use angle in 0-π range
        currentRadius = (semiMajor * (1 - e * e)) / (1 + e * Math.cos(angleInTransfer));
      }

      // Draw the position - use display angle for correct positioning
      const pos = polarToCartesian(dimensions, scaleDistance(dimensions, currentRadius, maxRadiusKm), normalizedAngle);

      ctx.beginPath();
      ctx.fillStyle = "#F1C40F";
      ctx.arc(pos.x, pos.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, [dimensions, result, dragAngle, activeOrbit]);

  const clearActivePoint = (force = false) => {
    if (!force && isTooltipPinned) return;
    setDragAngle(null);
    setActiveOrbit(null);
    setActivePoint(null);
    setActivePixel(null);
    if (force) setIsTooltipPinned(false);
  };

  const setBurnPoint = (point: HohmannDetailPoint, pixel: { x: number; y: number }, pinned: boolean) => {
    setActivePoint(point);
    setActivePixel(pixel);
    setIsTooltipPinned(pinned);
    setDragAngle(null);
    setActiveOrbit(null);
  };

  const setOrbitPoint = (
    orbitType: "initial" | "transfer" | "final",
    normalizedAngle: number,
    currentRadius: number,
    velocity: number,
    position: HohmannDetailPoint["position"],
    pixel: { x: number; y: number },
    pinned: boolean,
  ) => {
    setActivePoint({
      type: orbitType,
      position,
      distance: currentRadius,
      velocity,
      angle: normalizedAngle,
    });
    setActivePixel(pixel);
    setIsTooltipPinned(pinned);
    setDragAngle(normalizedAngle);
    setActiveOrbit(orbitType);
  };

  const updateActivePoint = (clientX: number, clientY: number, pinned = false) => {
    if (!canvasRef.current || !result) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Calculate angle from center of canvas
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;

    // Calculate normalized angle (0-2π)
    const angle = Math.atan2(-(y - centerY), x - centerX);
    const normalizedAngle = ((angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

    // Determine the maximum radius for scaling
    const initialRadius = result.initialRadiusM / 1000;
    const finalRadius = result.finalRadiusM / 1000;
    const maxRadiusKm = Math.max(initialRadius, finalRadius);

    // First burn point (at periapsis of initial orbit)
    const burn1Angle = 0;
    const burn1Point = polarToCartesian(dimensions, scaleDistance(dimensions, initialRadius, maxRadiusKm), burn1Angle);

    // Second burn point (at apoapsis of transfer orbit)
    const burn2Angle = Math.PI;
    const burn2Point = polarToCartesian(dimensions, scaleDistance(dimensions, finalRadius, maxRadiusKm), burn2Angle);

    // Check distances to burn points
    const burnDetectionRadius = DETECTION_RADIUS_PX; // pixels
    const distanceToBurn1 = Math.sqrt(Math.pow(x - burn1Point.x, 2) + Math.pow(y - burn1Point.y, 2));
    const distanceToBurn2 = Math.sqrt(Math.pow(x - burn2Point.x, 2) + Math.pow(y - burn2Point.y, 2));

    // Check if hovering over burn points
    if (distanceToBurn1 <= burnDetectionRadius) {
      // Hovering over the first burn point
      const mu = 3.986e14; // Earth's standard gravitational parameter (m^3/s^2)
      // Calculate transfer orbit velocity at periapsis (km/s)
      const semiMajor = (initialRadius + finalRadius) / 2;
      const vTransfer1 = Math.sqrt(mu * (2 / (initialRadius * 1000) - 1 / (semiMajor * 1000))) / 1000;

      const newPoint: HohmannDetailPoint = {
        type: "burn1",
        position: initialRadius < finalRadius ? "periapsis" : "apoapsis",
        distance: initialRadius,
        velocity: vTransfer1, // Velocity after the burn
        angle: burn1Angle,
        deltaV: result.deltaV1Ms,
        burnDescription:
          initialRadius < finalRadius
            ? "Increase velocity to enter transfer orbit"
            : "Decrease velocity to enter transfer orbit",
      };

      setBurnPoint(newPoint, burn1Point, pinned);
      return;
    }

    if (distanceToBurn2 <= burnDetectionRadius) {
      // Hovering over the second burn point
      const mu = 3.986e14; // Earth's standard gravitational parameter (m^3/s^2)
      const v2 = Math.sqrt(mu / (finalRadius * 1000)) / 1000; // Final orbit velocity (km/s)

      const newPoint: HohmannDetailPoint = {
        type: "burn2",
        position: initialRadius < finalRadius ? "apoapsis" : "periapsis",
        distance: finalRadius,
        velocity: v2, // Velocity after the burn
        angle: burn2Angle,
        deltaV: result.deltaV2Ms,
        burnDescription:
          initialRadius < finalRadius
            ? "Decrease velocity to circularize orbit"
            : "Increase velocity to circularize orbit",
      };

      setBurnPoint(newPoint, burn2Point, pinned);
      return;
    }

    // If not hovering over a burn point, determine which orbit is closest
    // Distance from cursor to center of canvas
    const distanceFromCenter = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));

    // Scaled distances for each orbit
    const initialOrbitRadius = scaleDistance(dimensions, initialRadius, maxRadiusKm);
    const finalOrbitRadius = scaleDistance(dimensions, finalRadius, maxRadiusKm);

    // For transfer orbit, calculate the distance based on the angle
    const semiMajor = (initialRadius + finalRadius) / 2;
    const eccentricity = 1 - Math.min(initialRadius, finalRadius) / semiMajor;

    // Use different angle calculation for the elliptical transfer orbit depending on direction
    let transferAngle: number;

    if (initialRadius < finalRadius) {
      // Going up - only consider angles in the top half (0 to π)
      if (normalizedAngle <= Math.PI) {
        transferAngle = normalizedAngle;
      } else {
        // Outside the valid range - use the closest valid point
        transferAngle = Math.PI; // Default to apoapsis
      }
    } else {
      // Going down - only consider angles in the bottom half (π to 2π)
      if (normalizedAngle >= Math.PI && normalizedAngle <= 2 * Math.PI) {
        // We map π-2π to 0-π for orbit calculations
        transferAngle = normalizedAngle - Math.PI;
      } else {
        // Outside the valid range - use the closest valid point
        transferAngle = 0; // Default to periapsis
      }
    }

    // Calculate transfer orbit radius at the given angle
    const transferOrbitEquation = (angleRad: number) => {
      // Make sure we're using the same angle calculation as in generateTransferPoints
      return (semiMajor * (1 - eccentricity * eccentricity)) / (1 + eccentricity * Math.cos(angleRad));
    };

    // Use the adjusted angle that matches our drawing logic
    const effectiveTransferAngle = transferAngle;
    const transferRadius = transferOrbitEquation(effectiveTransferAngle);
    const transferOrbitRadius = scaleDistance(dimensions, transferRadius, maxRadiusKm);

    // For transfer orbit, use the calculated point - match the display angle calculation from generateTransferPoints
    const displayAngle = initialRadius < finalRadius ? effectiveTransferAngle : effectiveTransferAngle + Math.PI;
    const transferPoint = polarToCartesian(dimensions, transferOrbitRadius, displayAngle);

    // Calculate distances to each orbit
    const distanceToInitialOrbit = Math.abs(distanceFromCenter - initialOrbitRadius);
    const distanceToFinalOrbit = Math.abs(distanceFromCenter - finalOrbitRadius);

    // For transfer orbit, use the calculated point
    const distanceToTransferOrbit = Math.sqrt(Math.pow(x - transferPoint.x, 2) + Math.pow(y - transferPoint.y, 2));

    // Threshold for considering a point close to an orbit
    const orbitDetectionThreshold = DETECTION_RADIUS_PX; // pixels

    // Find the closest orbit
    const orbitDistances = [
      { type: "initial", distance: distanceToInitialOrbit },
      { type: "final", distance: distanceToFinalOrbit },
      { type: "transfer", distance: distanceToTransferOrbit },
    ];

    // Sort by distance
    orbitDistances.sort((a, b) => a.distance - b.distance);

    // Check if we're close enough to any orbit
    if (orbitDistances[0].distance <= orbitDetectionThreshold) {
      const mu = 3.986e14;
      let currentRadius: number;
      let velocity: number;
      let position: HohmannDetailPoint["position"] = "orbit";
      let pointPixel: { x: number; y: number };

      // For transfer orbit, only activate if it's a valid point on the ellipse
      if (orbitDistances[0].type === "transfer") {
        // Only highlight the transfer orbit if the mouse is over a valid part
        // For going up, that's the top half, for going down, that's the bottom half
        const isValidTransferPoint =
          (initialRadius < finalRadius && normalizedAngle <= Math.PI) ||
          (initialRadius >= finalRadius && normalizedAngle >= Math.PI);

        if (isValidTransferPoint) {
          currentRadius = transferRadius;
          velocity = Math.sqrt(mu * (2 / (currentRadius * 1000) - 1 / (semiMajor * 1000))) / 1000;
          if (Math.abs(effectiveTransferAngle) < 0.01 || Math.abs(effectiveTransferAngle - 2 * Math.PI) < 0.01) {
            position = initialRadius < finalRadius ? "periapsis" : "apoapsis";
          } else if (Math.abs(effectiveTransferAngle - Math.PI) < 0.01) {
            position = initialRadius < finalRadius ? "apoapsis" : "periapsis";
          }
          pointPixel = transferPoint;
          setOrbitPoint("transfer", normalizedAngle, currentRadius, velocity, position, pointPixel, pinned);
        } else {
          // Not a valid point on transfer orbit
          clearActivePoint(true);
        }
      } else {
        // For initial or final orbits, always activate
        const orbitType = orbitDistances[0].type as "initial" | "final";
        currentRadius = orbitType === "initial" ? initialRadius : finalRadius;
        velocity = Math.sqrt(mu / (currentRadius * 1000)) / 1000;
        if (Math.abs(normalizedAngle) < 0.01 || Math.abs(normalizedAngle - 2 * Math.PI) < 0.01) {
          position = "periapsis";
        } else if (Math.abs(normalizedAngle - Math.PI) < 0.01) {
          position = "apoapsis";
        }
        pointPixel = polarToCartesian(
          dimensions,
          scaleDistance(dimensions, currentRadius, maxRadiusKm),
          normalizedAngle,
        );
        setOrbitPoint(orbitType, normalizedAngle, currentRadius, velocity, position, pointPixel, pinned);
      }
    } else {
      // If not close to any orbit, clear the indicators
      clearActivePoint(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isTooltipPinned) return;
    updateActivePoint(e.clientX, e.clientY);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    updateActivePoint(e.clientX, e.clientY, true);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    updateActivePoint(touch.clientX, touch.clientY, true);
  };

  const handleMouseLeave = () => {
    clearActivePoint();
  };

  const tooltipStyle =
    activePixel && activePoint
      ? {
          left: Math.min(
            Math.max(activePixel.x - TOOLTIP_WIDTH / 2, TOOLTIP_PADDING),
            Math.max(TOOLTIP_PADDING, dimensions.width - TOOLTIP_WIDTH - TOOLTIP_PADDING),
          ),
          top: Math.min(
            Math.max(activePixel.y + 16, TOOLTIP_PADDING),
            Math.max(TOOLTIP_PADDING, dimensions.height - TOOLTIP_HEIGHT - TOOLTIP_PADDING),
          ),
          width: TOOLTIP_WIDTH,
        }
      : undefined;

  const formatPointType = (point: HohmannDetailPoint) => {
    if (point.type === "burn1") return "First Burn";
    if (point.type === "burn2") return "Second Burn";
    if (point.type === "initial") return "Initial Orbit";
    if (point.type === "transfer") return "Transfer Orbit";
    return "Final Orbit";
  };

  return (
    <div ref={containerRef} className="relative w-full flex-1">
      <div className="relative mx-auto" style={{ width: dimensions.width, height: dimensions.height }}>
        <canvas
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          className="mx-auto block rounded-md"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
          onTouchStart={handleTouchStart}
          style={{ cursor: "crosshair", touchAction: "manipulation" }}
        />
        {activePoint && tooltipStyle && (
          <div
            className="border-border bg-popover text-popover-foreground pointer-events-none absolute z-10 rounded-md border p-3 text-xs shadow-lg"
            style={tooltipStyle}
          >
            <div className="text-foreground mb-2 text-sm font-semibold">{formatPointType(activePoint)}</div>
            <div className="space-y-1">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Position</span>
                <span className="font-medium capitalize">{activePoint.position}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Radius</span>
                <span className="font-medium">
                  {activePoint.distance.toLocaleString(undefined, { maximumFractionDigits: 0 })} km
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Velocity</span>
                <span className="font-medium">{activePoint.velocity.toFixed(3)} km/s</span>
              </div>
              {activePoint.deltaV !== undefined && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Delta-V</span>
                  <span className="font-medium">{activePoint.deltaV.toFixed(1)} m/s</span>
                </div>
              )}
              {activePoint.burnDescription && <div className="text-foreground pt-1">{activePoint.burnDescription}</div>}
            </div>
          </div>
        )}
      </div>
      <div className="text-muted-foreground mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
        <div className="flex items-center">
          <div className="mr-2 h-3 w-3 rounded-full bg-[#9D6EC1]"></div>
          <span>Initial Orbit</span>
        </div>
        <div className="flex items-center">
          <div className="mr-2 h-3 w-3 rounded-full bg-[#E74C3C]"></div>
          <span>Transfer Orbit</span>
        </div>
        <div className="flex items-center">
          <div className="mr-2 h-3 w-3 rounded-full bg-[#2ECC71]"></div>
          <span>Final Orbit</span>
        </div>
        <div className="flex items-center">
          <div className="mr-2 h-3 w-3 rounded-full bg-[#FFCC00]"></div>
          <span>Burn Points</span>
        </div>
      </div>
      <div className="text-muted-foreground mt-3 text-center text-xs">
        Hover or tap near an orbit or burn point for local values.
      </div>
    </div>
  );
};

export default InteractiveTransfer;
