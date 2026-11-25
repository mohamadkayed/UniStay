import * as reviewsService from '../services/reviews.service.js'

export async function getReviews(req, res) {
  res.json(await reviewsService.getReviews(req.params.id, req.query))
}

// The service checks that the student has an accepted request for this dorm
export async function createReview(req, res) {
  res.status(201).json(await reviewsService.createReview(req.user, req.params.id, req.body))
}
