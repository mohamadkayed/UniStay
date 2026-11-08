import { findActiveCampuses } from '../models/campuses.model.js'
import { findActiveUniversities } from '../models/universities.model.js'

// The client needs a name and a location for each choice, and locations live on campuses.
// So each campus is one row: its _id is the campus id, which is what listings and students store.
export async function getUniversityList() {
  const [universities, campuses] = await Promise.all([findActiveUniversities(), findActiveCampuses()])

  const rows = []
  campuses.forEach((campus) => {
    const university = universities.find((item) => item._id.equals(campus.university))
    if (!university) return
    rows.push({
      _id: campus._id,
      name: `${university.name} – ${campus.name}`,
      shortName: university.shortName,
      city: campus.city,
      lat: campus.location.lat,
      lng: campus.location.lng,
    })
  })
  return rows.sort((first, second) => first.name.localeCompare(second.name))
}
