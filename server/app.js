import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './src/config/env.js'
import { errorHandler } from './src/middleware/errorHandler.js'
import { notFound } from './src/middleware/notFound.js'
import apiRoutes from './src/routes/index.js'

const app = express()

// cross-origin: the client (port 5173) must be allowed to show photos from this server (port 5000)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({ origin: env.CLIENT_URL }))
app.use(express.json())
if (env.NODE_ENV === 'development') app.use(morgan('dev'))

// Uploaded listing photos: /uploads/listings/<file name>
// Only the listings folder is public. uploads/verification (owners' private documents) is never served here:
// only the admin download route can send those files.
app.use('/uploads/listings', express.static('uploads/listings'))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api', apiRoutes)

// These two stay last: they catch what nothing above answered
app.use(notFound)
app.use(errorHandler)

export default app
