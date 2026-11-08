import * as requestsService from '../services/requests.service.js'

export async function createRequest(req, res) {
  res.status(201).json(await requestsService.createRequest(req.user, req.body))
}

export async function getMyRequests(req, res) {
  res.json(await requestsService.getMyRequests(req.user._id))
}

export async function getRequest(req, res) {
  res.json(await requestsService.getRequest(req.user, req.params.id))
}

export async function addMessage(req, res) {
  res.status(201).json(await requestsService.addMessage(req.user, req.params.id, req.body.text))
}

export async function cancelRequest(req, res) {
  res.json(await requestsService.cancelRequest(req.user, req.params.id))
}
