import { MongoClient } from 'mongodb'
import { env } from './env.js'

// Give up after 5 seconds if MongoDB is not running, instead of waiting 30
const client = new MongoClient(env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
let db = null

export async function connectDB() {
  await client.connect()
  db = client.db(env.DB_NAME)
  console.log(`MongoDB connected, database: ${env.DB_NAME}`)
  return db
}

export function getDb() {
  if (!db) throw new Error('The database is not connected yet. Call connectDB() first.')
  return db
}
