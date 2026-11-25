import * as listingsService from '../services/listings.service.js'

// req.query = the filters in the URL (?city=...&maxRent=...)
export async function searchDorms(req, res) {
  res.json(await listingsService.searchDorms(req.query))
}

// req.params.id = the id in the URL /dorms/:id
export async function getDorm(req, res) {
  res.json(await listingsService.getDormDetails(req.params.id))
}
