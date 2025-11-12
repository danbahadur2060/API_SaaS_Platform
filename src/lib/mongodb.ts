import { MongoClient, Db, Collection, ObjectId as MongoObjectId, Document, MongoClientOptions } from 'mongodb'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not defined')
}

// Cache the MongoClient across hot-reloads in development
let _clientPromise: Promise<MongoClient>

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

if (!global._mongoClientPromise) {
  const options: MongoClientOptions = {
    // Use TLS for Atlas ("ssl" is deprecated alias). SRV URIs imply TLS, but we enforce it here.
    tls: true,
    // Helpful in dev to fail fast instead of hanging for 30s
    serverSelectionTimeoutMS: 10000,
    // If you're behind a TLS-inspecting proxy on local dev, opt-in to allow invalid certs.
    // NEVER enable this in production.
    ...(process.env.MONGODB_TLS_INSECURE === '1' ? { tlsAllowInvalidCertificates: true } : {}),
    // Ensure we connect to the replica set discovered via SRV, not a single host.
    directConnection: false,
  }

  const client = new MongoClient(process.env.DATABASE_URL, options)
  global._mongoClientPromise = client.connect()
}

_clientPromise = global._mongoClientPromise!

export const clientPromise = _clientPromise

export async function getDb(): Promise<Db> {
  const client = await clientPromise
  // If DATABASE_URL includes a database name, MongoClient will default to it when calling client.db()
  return client.db()
}

export async function getCollection<T extends Document = Document>(name: string): Promise<Collection<T>> {
  const db = await getDb()
  return db.collection<T>(name)
}

export const ObjectId = MongoObjectId
