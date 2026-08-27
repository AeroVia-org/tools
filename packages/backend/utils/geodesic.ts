export const MEAN_EARTH_RADIUS_KM = 6371.0088;

export type GeoCoordinate = {
  latitude: number;
  longitude: number;
};

export type GreatCircleMeasurement = {
  centralAngleDeg: number;
  distanceKm: number;
  initialBearingDeg: number;
  finalBearingDeg: number;
};

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const toDegrees = (radians: number) => (radians * 180) / Math.PI;
const normalizeBearing = (degrees: number) => ((degrees % 360) + 360) % 360;
const normalizeLongitude = (degrees: number) => ((degrees + 540) % 360) - 180;

function validateCoordinate(coordinate: GeoCoordinate, label: string) {
  if (!Number.isFinite(coordinate.latitude) || coordinate.latitude < -90 || coordinate.latitude > 90) {
    throw new Error(`${label} latitude must be between -90 and 90 degrees.`);
  }

  if (!Number.isFinite(coordinate.longitude) || coordinate.longitude < -180 || coordinate.longitude > 180) {
    throw new Error(`${label} longitude must be between -180 and 180 degrees.`);
  }
}

export function calculateGreatCircleMeasurement(
  start: GeoCoordinate,
  end: GeoCoordinate,
  earthRadiusKm = MEAN_EARTH_RADIUS_KM,
): GreatCircleMeasurement {
  validateCoordinate(start, "Start");
  validateCoordinate(end, "End");

  if (!Number.isFinite(earthRadiusKm) || earthRadiusKm <= 0) {
    throw new Error("Earth radius must be positive.");
  }

  const startLatitude = toRadians(start.latitude);
  const endLatitude = toRadians(end.latitude);
  const latitudeDelta = toRadians(end.latitude - start.latitude);
  const longitudeDelta = toRadians(end.longitude - start.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(startLatitude) * Math.cos(endLatitude) * Math.sin(longitudeDelta / 2) ** 2;
  const centralAngle = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(Math.max(0, 1 - haversine)));
  const initialBearingDeg = normalizeBearing(
    toDegrees(
      Math.atan2(
        Math.sin(longitudeDelta) * Math.cos(endLatitude),
        Math.cos(startLatitude) * Math.sin(endLatitude) -
          Math.sin(startLatitude) * Math.cos(endLatitude) * Math.cos(longitudeDelta),
      ),
    ),
  );
  const finalBearingDeg = normalizeBearing(
    toDegrees(
      Math.atan2(
        Math.sin(-longitudeDelta) * Math.cos(startLatitude),
        Math.cos(endLatitude) * Math.sin(startLatitude) -
          Math.sin(endLatitude) * Math.cos(startLatitude) * Math.cos(-longitudeDelta),
      ),
    ) + 180,
  );

  return {
    centralAngleDeg: toDegrees(centralAngle),
    distanceKm: earthRadiusKm * centralAngle,
    initialBearingDeg,
    finalBearingDeg,
  };
}

export function createGreatCircleSegments(start: GeoCoordinate, end: GeoCoordinate): GeoCoordinate[][] {
  const measurement = calculateGreatCircleMeasurement(start, end);
  const pointCount = Math.max(2, Math.ceil(measurement.centralAngleDeg / 2) + 1);
  const initialBearing = toRadians(measurement.initialBearingDeg);
  const centralAngle = toRadians(measurement.centralAngleDeg);
  const startLatitude = toRadians(start.latitude);
  const startLongitude = toRadians(start.longitude);
  const coordinates: GeoCoordinate[] = [];

  for (let index = 0; index < pointCount; index += 1) {
    const fraction = index / (pointCount - 1);
    const distance = centralAngle * fraction;
    const latitude = Math.asin(
      Math.sin(startLatitude) * Math.cos(distance) +
        Math.cos(startLatitude) * Math.sin(distance) * Math.cos(initialBearing),
    );
    const longitude =
      startLongitude +
      Math.atan2(
        Math.sin(initialBearing) * Math.sin(distance) * Math.cos(startLatitude),
        Math.cos(distance) - Math.sin(startLatitude) * Math.sin(latitude),
      );

    coordinates.push({
      latitude: toDegrees(latitude),
      longitude: normalizeLongitude(toDegrees(longitude)),
    });
  }

  coordinates[0] = start;
  coordinates[coordinates.length - 1] = end;

  const segments: GeoCoordinate[][] = [[coordinates[0]]];

  for (const coordinate of coordinates.slice(1)) {
    const segment = segments[segments.length - 1];
    const previous = segment[segment.length - 1];
    const longitudeDelta = coordinate.longitude - previous.longitude;

    if (Math.abs(longitudeDelta) <= 180) {
      segment.push(coordinate);
      continue;
    }

    const boundaryLongitude = previous.longitude > 0 ? 180 : -180;
    const unwrappedLongitude = coordinate.longitude + (previous.longitude > 0 ? 360 : -360);
    const crossingFraction = (boundaryLongitude - previous.longitude) / (unwrappedLongitude - previous.longitude);
    const crossingLatitude = previous.latitude + crossingFraction * (coordinate.latitude - previous.latitude);

    segment.push({ latitude: crossingLatitude, longitude: boundaryLongitude });
    segments.push([{ latitude: crossingLatitude, longitude: -boundaryLongitude }, coordinate]);
  }

  return segments;
}

export function formatGreatCircleDistance(distanceKm: number) {
  if (distanceKm < 1) {
    const distanceMeters = distanceKm * 1000;

    return {
      primary: `${Math.round(distanceMeters)} m`,
      secondary: `${Math.round(distanceMeters * 3.28084)} ft`,
    };
  }

  const precision = distanceKm >= 100 ? 0 : distanceKm >= 10 ? 1 : 2;

  return {
    primary: `${distanceKm.toFixed(precision)} km`,
    secondary: `${(distanceKm * 0.621371).toFixed(precision)} mi`,
  };
}

export function formatBearing(bearingDeg: number) {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const direction = directions[Math.round(normalizeBearing(bearingDeg) / 45) % directions.length];
  return `${Math.round(normalizeBearing(bearingDeg))}° ${direction}`;
}
