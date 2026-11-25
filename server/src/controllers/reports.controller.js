import { createReport as saveReport } from '../services/reports.service.js'

// Renamed on import (as saveReport) so it does not clash with this function's name
export async function createReport(req, res) {
  res.status(201).json(await saveReport(req.user, req.body))
}
