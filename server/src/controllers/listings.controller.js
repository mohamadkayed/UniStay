import * as listingsService from '../services/listings.service.js'

export async function searchDorms(req, res) {
  res.json(await listingsService.searchDorms(req.query))
}

export async function getDorm(req, res) {
  res.json(await listingsService.getDormDetails(req.params.id))
}
