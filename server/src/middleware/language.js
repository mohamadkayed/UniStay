import { translateBody } from '../utils/translate.js'

// The website sends Accept-Language: ar when the user chose Arabic (en otherwise).
// req.language is 'ar' or 'en'. For Arabic, every JSON answer is translated just before it is sent,
// so the services and controllers keep writing their messages in English only.
export function language(req, res, next) {
  req.language = (req.get('Accept-Language') || '').toLowerCase().startsWith('ar') ? 'ar' : 'en'
  if (req.language !== 'ar') return next()

  const sendJson = res.json.bind(res)
  res.json = (body) => sendJson(translateBody(body))
  next()
}
