import { getDistanceKm } from './distance.js'

const NEARBY_KM = 15

// Every campus within 15 km of the dorm, closest first. A dorm far from all of them gets the closest one.
// Search uses this list to find dorms "near my university".
export function findNearbyCampuses(location, campuses) {
  const byDistance = campuses
    .map((campus) => ({ campus: campus._id, distanceKm: getDistanceKm(campus.location, location) }))
    .sort((first, second) => first.distanceKm - second.distanceKm)
  const nearby = byDistance.filter((item) => item.distanceKm <= NEARBY_KM)
  return nearby.length > 0 ? nearby : byDistance.slice(0, 1)
}
