import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './src/config/env.js'
import { errorHandler } from './src/middleware/errorHandler.js'
import { notFound } from './src/middleware/notFound.js'
import apiRoutes from './src/routes/index.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: env.CLIENT_URL }))
app.use(express.json())
if (env.NODE_ENV === 'development') app.use(morgan('dev'))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api', apiRoutes)

// These two stay last: they catch what nothing above answered
app.use(notFound)
app.use(errorHandler)

export default app
