// Turns an axios error into a message we can show in an Alert
export function getErrorMessage(error, fallbackMessage) {
  // The server answered with its own message
  if (error.response?.data?.message) return error.response.data.message
  // The request never reached the server (backend down, no internet)
  if (!error.response) return 'Could not reach the server. Please try again later.'
  return fallbackMessage
}
