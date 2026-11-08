const EARTH_RADIUS_KM = 6371

function toRadians(degrees) {
  return (degrees * Math.PI) / 180
}

// Straight-line distance in km between two points { lat, lng } (Haversine formula), e.g. 1.4
// It ignores roads. The same formula as client/src/utils/distance.js.
export function getDistanceKm(from, to) {
  const latDifference = toRadians(to.lat - from.lat)
  const lngDifference = toRadians(to.lng - from.lng)

  const a =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(lngDifference / 2) ** 2
  const distanceKm = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))

  return Math.round(distanceKm * 10) / 10
}
