import { calculateEstimate } from '../services/cost.service.js'
import { saveEstimate } from '../services/costEstimates.service.js'

export function calculate(req, res) {
  res.json(calculateEstimate(req.body))
}

export async function save(req, res) {
  res.status(201).json(await saveEstimate(req.user._id, req.body))
}
