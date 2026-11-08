import * as reviewsService from '../services/reviews.service.js'

export async function getReviews(req, res) {
  res.json(await reviewsService.getReviews(req.params.id))
}

export async function createReview(req, res) {
  res.status(201).json(await reviewsService.createReview(req.user, req.params.id, req.body))
}
