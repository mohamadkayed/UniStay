import { getUniversityList } from '../services/universities.service.js'

export async function listUniversities(req, res) {
  res.json(await getUniversityList())
}
