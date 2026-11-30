import { buildSuccessBody } from '../utils/response.js'

// Only requests with the header "X-Client: mobile" get the new answer shape.
// The website does not send it, so it keeps reading exactly what it read before.
export function mobileResponse(req, res, next) {
  req.isMobile = req.get('X-Client') === 'mobile'
  if (!req.isMobile) return next()

  const sendJson = res.json.bind(res)
  res.json = (body) => {
    if (res.statusCode < 400) return sendJson(buildSuccessBody(body))
    // Errors from errorHandler already have "success". The rate limiters send only { message }.
    return sendJson(body?.success === undefined ? { success: false, ...body } : body)
  }
  next()
}
