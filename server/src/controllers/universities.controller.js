import { getUniversityList } from '../services/universities.service.js'

// Public list: used by the search filters and the register/profile forms
export async function listUniversities(req, res) {
  res.json(await getUniversityList())
}
