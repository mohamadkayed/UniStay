import app from './app.js'
import { checkCollections } from './src/config/checkCollections.js'
import { connectDB } from './src/config/db.js'
import { env } from './src/config/env.js'

// Connect first, so the server never answers requests without a database
async function startServer() {
  await connectDB()
  await checkCollections() // warns if a collection from the ERD is missing in Compass

  // 0.0.0.0 = listen on every network card, so a phone on the same Wi-Fi can connect
  app.listen(env.PORT, '0.0.0.0', (error) => {
    if (error) throw error
    console.log(`Server running on http://localhost:${env.PORT}`)
  })
}

// If the database is not reachable, stop with an error code instead of running half-broken
startServer().catch((error) => {
  console.error(`Could not start the server: ${error.message}`)
  process.exit(1)
})
