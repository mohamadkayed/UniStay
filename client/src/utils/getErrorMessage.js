import { t } from './i18n'
// Turns an axios error into a message we can show in an Alert
export function getErrorMessage(error, fallbackMessage) {
  // The server answered with its own message
  if (error.response?.data?.message) return error.response.data.message
  // The request never reached the server (backend down, no internet)
  if (!error.response) return t('Could not reach the server. Please try again later.')
  return fallbackMessage
}

// The same, for a request made with responseType: 'blob' (a file download). When the server answers with an
// error instead of the file, axios still gives the answer as a Blob, so its JSON { message } must be read first.
export async function getBlobErrorMessage(error, fallbackMessage) {
  const data = error.response?.data
  if (data instanceof Blob) {
    try {
      const { message } = JSON.parse(await data.text())
      if (message) return message
    } catch {
      // Not JSON: use the fallback below
    }
  }
  return getErrorMessage(error, fallbackMessage)
}
