import * as reviewsService from '../services/reviews.service.js'
import * as savedService from '../services/saved.service.js'
import * as usersService from '../services/users.service.js'

export async function getMyProfile(req, res) {
  res.json(await usersService.getProfile(req.user))
}

export async function updateMyProfile(req, res) {
  res.json(await usersService.updateProfile(req.user, req.body))
}

export async function updateMyPreferences(req, res) {
  res.json(await usersService.updatePreferences(req.user, req.body))
}

export async function updateMyRoommateProfile(req, res) {
  res.json(await usersService.updateRoommateProfile(req.user, req.body))
}

export async function changeMyPassword(req, res) {
  res.json(await usersService.changePassword(req.user, req.body))
}

// Saves the dorm if it is not saved, removes it if it is (answers { saved: true/false })
export async function toggleSavedDorm(req, res) {
  res.json(await savedService.toggleSavedDorm(req.user._id, req.params.dormId))
}

export async function getMyReviews(req, res) {
  res.json(await reviewsService.getMyReviews(req.user._id))
}

export async function getSavedDorms(req, res) {
  res.json(await savedService.getSavedDorms(req.user._id))
}
