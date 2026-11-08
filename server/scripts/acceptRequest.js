// TEMPORARY, for the demo: the owner screens will replace it.
// Accepts a request and notifies the student. Run with: node scripts/acceptRequest.js <requestId>
import { connectDB } from '../src/config/db.js'
import { acceptRequest } from '../src/services/requests.service.js'

const requestId = process.argv[2]

async function run() {
  if (!requestId) throw new Error('Give the request id: node scripts/acceptRequest.js <requestId>')
  await connectDB()
  await acceptRequest(requestId)
  console.log(`Request ${requestId} is accepted, and the student was notified.`)
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`Could not accept the request: ${error.message}`)
    process.exit(1)
  })
