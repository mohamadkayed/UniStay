import * as requestsService from '../services/requests.service.js'

// The student's id comes from req.user (the token), never from the body, so nobody can send a request as someone else
export async function createRequest(req, res) {
  res.status(201).json(await requestsService.createRequest(req.user, req.body))
}

export async function getMyRequests(req, res) {
  res.json(await requestsService.getMyRequests(req.user._id, req.query))
}

// The service checks that this request belongs to the user
export async function getRequest(req, res) {
  res.json(await requestsService.getRequest(req.user, req.params.id))
}

export async function markRead(req, res) {
  await requestsService.markRequestRead(req.user, req.params.id)
  res.json({ message: 'Messages marked as read.' })
}

export async function addMessage(req, res) {
  res.status(201).json(await requestsService.addMessage(req.user, req.params.id, req.body.text))
}

export async function cancelRequest(req, res) {
  res.json(await requestsService.cancelRequest(req.user, req.params.id))
}
