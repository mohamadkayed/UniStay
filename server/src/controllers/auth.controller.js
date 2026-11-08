import * as authService from '../services/auth.service.js'

export async function register(req, res) {
  await authService.registerUser(req.body)
  res.status(201).json({ message: 'Account created. Please check your email to verify it.' })
}

export async function verifyEmail(req, res) {
  await authService.verifyEmail(req.params.token)
  res.json({ message: 'Your email is verified. You can log in now.' })
}

export async function resendVerification(req, res) {
  await authService.resendVerification(req.body.email)
  res.json({ message: 'If this email needs verifying, a new link is on its way.' })
}

export async function login(req, res) {
  const { token, user } = await authService.loginUser(req.body)
  res.json({ token, user })
}

export async function forgotPassword(req, res) {
  await authService.forgotPassword(req.body.email)
  res.json({ message: 'If this email has an account, a reset link is on its way.' })
}

export async function resetPassword(req, res) {
  await authService.resetPassword(req.params.token, req.body.password)
  res.json({ message: 'Your password was changed. You can log in now.' })
}

export function me(req, res) {
  res.json(req.user)
}
