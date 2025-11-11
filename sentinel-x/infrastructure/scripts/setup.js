#!/usr/bin/env node
/**
 * SENTINEL-X Setup Script
 * Initializes the project for first-time use
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const readline = require('readline')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

const question = (query) => new Promise((resolve) => rl.question(query, resolve))

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
}

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  title: (msg) => console.log(`\n${colors.bright}${msg}${colors.reset}\n`),
}

async function main() {
  log.title('🚀 SENTINEL-X Supreme Setup Wizard')

  // Check Node.js version
  const nodeVersion = process.version
  const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0])
  if (majorVersion < 20) {
    log.error(`Node.js 20+ required. Current: ${nodeVersion}`)
    process.exit(1)
  }
  log.success(`Node.js ${nodeVersion}`)

  // Check pnpm
  try {
    execSync('pnpm --version', { stdio: 'ignore' })
    log.success('pnpm installed')
  } catch {
    log.info('Installing pnpm...')
    execSync('npm install -g pnpm', { stdio: 'inherit' })
    log.success('pnpm installed')
  }

  // Create .env if it doesn't exist
  const envPath = path.join(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) {
    log.info('Creating .env file...')
    const envExample = fs.readFileSync(path.join(process.cwd(), '.env.example'), 'utf8')
    fs.writeFileSync(envPath, envExample)
    log.success('.env file created')
  }

  // Prompt for API keys
  log.title('🔑 API Keys Configuration')
  log.warn('You need API keys to run SENTINEL-X')

  const openaiKey = await question('OpenAI API Key (or press Enter to skip): ')
  const anthropicKey = await question('Anthropic API Key (or press Enter to skip): ')
  const geminiKey = await question('Google Gemini API Key (or press Enter to skip): ')
  const githubToken = await question('GitHub Token (or press Enter to skip): ')
  const hfToken = await question('HuggingFace Token (or press Enter to skip): ')

  // Update .env
  let envContent = fs.readFileSync(envPath, 'utf8')
  if (openaiKey) envContent = envContent.replace(/OPENAI_API_KEY=.*/g, `OPENAI_API_KEY="${openaiKey}"`)
  if (anthropicKey) envContent = envContent.replace(/ANTHROPIC_API_KEY=.*/g, `ANTHROPIC_API_KEY="${anthropicKey}"`)
  if (geminiKey) envContent = envContent.replace(/GEMINI_API_KEY=.*/g, `GEMINI_API_KEY="${geminiKey}"`)
  if (githubToken) envContent = envContent.replace(/GITHUB_TOKEN=.*/g, `GITHUB_TOKEN="${githubToken}"`)
  if (hfToken) envContent = envContent.replace(/HUGGINGFACE_TOKEN=.*/g, `HUGGINGFACE_TOKEN="${hfToken}"`)

  fs.writeFileSync(envPath, envContent)
  log.success('API keys configured')

  // Install dependencies
  log.title('📦 Installing Dependencies')
  log.info('This may take a few minutes...')
  execSync('pnpm install', { stdio: 'inherit' })
  log.success('Dependencies installed')

  // Generate Prisma client
  log.title('🗄️  Setting up Database')
  execSync('cd packages/database && pnpm prisma generate', { stdio: 'inherit' })
  log.success('Database schema generated')

  // Final instructions
  log.title('✨ Setup Complete!')
  console.log(`
${colors.green}Next steps:${colors.reset}

1. Start databases:
   ${colors.blue}docker-compose up -d postgres redis qdrant${colors.reset}

2. Run migrations:
   ${colors.blue}cd packages/database && pnpm prisma migrate dev${colors.reset}

3. Start development:
   ${colors.blue}pnpm dev${colors.reset}

4. Or deploy with Docker:
   ${colors.blue}bash infrastructure/scripts/deploy-local.sh${colors.reset}

${colors.yellow}Important URLs:${colors.reset}
  Frontend:    http://localhost:3000
  Collector:   http://localhost:8001
  Analyzer:    http://localhost:8002
  Grafana:     http://localhost:3001

${colors.green}Happy intelligence gathering! 🚀🧠${colors.reset}
  `)

  rl.close()
}

main().catch((error) => {
  log.error(`Setup failed: ${error.message}`)
  process.exit(1)
})
