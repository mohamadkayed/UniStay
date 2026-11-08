import * as roommatesService from '../services/roommates.service.js'

export async function findRoommates(req, res) {
  res.json(await roommatesService.findRoommates(req.user, req.query))
}

export async function getRoommate(req, res) {
  res.json(await roommatesService.getRoommate(req.user, req.params.userId))
}

export async function sendRequest(req, res) {
  res.status(201).json(await roommatesService.sendRequest(req.user, req.params.userId, req.body.message))
}

export async function getRequests(req, res) {
  res.json(await roommatesService.getRequests(req.user._id))
}

export async function respondToRequest(req, res) {
  res.json(await roommatesService.respondToRequest(req.user, req.params.id, req.body.status))
}
