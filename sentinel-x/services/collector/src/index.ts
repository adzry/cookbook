import express from 'express'
import { Queue, Worker } from 'bullmq'
import { Redis } from 'ioredis'
import { prisma } from '@sentinel-x/database'
import { GitHubCollector, HuggingFaceCollector } from '@sentinel-x/core'
import 'dotenv/config'

const app = express()
const port = process.env.PORT || 8001

// Redis connection
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
})

// Initialize collectors
const githubCollector = new GitHubCollector(process.env.GITHUB_TOKEN)
const hfCollector = new HuggingFaceCollector(process.env.HUGGINGFACE_TOKEN)

// Create queue
const collectorQueue = new Queue('collector', { connection: redis })

// Worker to process collection jobs
const worker = new Worker(
  'collector',
  async (job) => {
    const { type, source, config } = job.data
    console.log(`Processing ${type}:${source}`)

    try {
      switch (type) {
        case 'github-trending':
          const repos = await githubCollector.getTrending(source, config.since)
          await prisma.gitHubRepo.createMany({
            data: repos,
            skipDuplicates: true,
          })
          return { success: true, count: repos.length }

        case 'huggingface-spaces':
          const spaces = await hfCollector.getTrendingSpaces()
          await prisma.hFSpace.createMany({
            data: spaces,
            skipDuplicates: true,
          })
          return { success: true, count: spaces.length }

        case 'huggingface-models':
          const models = await hfCollector.getTrendingModels()
          await prisma.hFModel.createMany({
            data: models,
            skipDuplicates: true,
          })
          return { success: true, count: models.length }

        default:
          throw new Error(`Unknown collector type: ${type}`)
      }
    } catch (error) {
      console.error(`Collection failed for ${type}:${source}`, error)
      throw error
    }
  },
  { connection: redis, concurrency: 5 }
)

// Schedule collectors
const scheduleCollectors = async () => {
  console.log('📅 Scheduling collectors...')

  // GitHub trending - every hour
  await collectorQueue.add(
    'github-trending',
    { type: 'github-trending', source: 'all', config: { since: 'daily' } },
    { repeat: { pattern: '0 * * * *' } }
  )

  // HuggingFace spaces - every 30 minutes
  await collectorQueue.add(
    'huggingface-spaces',
    { type: 'huggingface-spaces', source: 'trending', config: {} },
    { repeat: { pattern: '*/30 * * * *' } }
  )

  // HuggingFace models - every hour
  await collectorQueue.add(
    'huggingface-models',
    { type: 'huggingface-models', source: 'trending', config: {} },
    { repeat: { pattern: '0 * * * *' } }
  )

  console.log('✅ Collectors scheduled')
}

// Express routes
app.get('/health', (req, res) => {
  res.json({ status: 'operational', service: 'collector' })
})

app.get('/stats', async (req, res) => {
  const jobs = await collectorQueue.getJobCounts()
  res.json({
    queue: 'collector',
    jobs,
    timestamp: new Date().toISOString(),
  })
})

// Start server
const start = async () => {
  console.log('🚀 SENTINEL-X Collector Service Starting...')

  await prisma.$connect()
  console.log('✅ Database connected')

  await scheduleCollectors()

  app.listen(port, () => {
    console.log(`✅ Collector Service running on port ${port}`)
  })
}

start().catch((error) => {
  console.error('Failed to start collector service:', error)
  process.exit(1)
})
