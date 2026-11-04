// Helpers for mock mode (VITE_USE_MOCK=true). Delete this file with mock mode when the backend is ready.

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const MOCK_DELAY_MS = 400

// Pretend to be a server: answer after a short delay.
// structuredClone gives the page a copy, so a page can never change the mock data by accident.
export function mockResponse(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), MOCK_DELAY_MS)
  })
}

// Pretend the server answered with an error, in the same shape axios uses (error.response.data.message)
export function mockError(status, message) {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject({ response: { status, data: { message } } }), MOCK_DELAY_MS)
  })
}
