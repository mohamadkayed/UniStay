import { createReport as saveReport } from '../services/reports.service.js'

export async function createReport(req, res) {
  res.status(201).json(await saveReport(req.user, req.body))
}
