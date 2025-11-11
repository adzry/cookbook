import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-6 py-24">
        <div className="text-center space-y-8">
          {/* Logo/Title */}
          <h1 className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse-glow">
            SENTINEL-X
          </h1>

          <p className="text-2xl md:text-3xl text-gray-300 font-light">
            Supreme Global Intelligence Platform
          </p>

          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Military-grade intelligence monitoring with AI supremacy.
            Real-time tracking of global news, AI models, GitHub trends, and open-source innovations.
          </p>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-5xl mx-auto">
            <FeatureCard
              icon="🌍"
              title="Global Intelligence"
              description="Monitor 100+ news sources in real-time across multiple languages"
            />
            <FeatureCard
              icon="🧠"
              title="AI Supremacy"
              description="Track OpenAI, Anthropic, Gemini, and open-source AI models"
            />
            <FeatureCard
              icon="🚀"
              title="GitHub Trending"
              description="Real-time monitoring of trending repositories and developers"
            />
            <FeatureCard
              icon="🤗"
              title="Hugging Face"
              description="Track 500K+ models, spaces, and datasets"
            />
            <FeatureCard
              icon="📊"
              title="Predictive Analytics"
              description="Multi-model AI predictions with consensus analysis"
            />
            <FeatureCard
              icon="🔔"
              title="Smart Alerts"
              description="P0-P3 priority notifications for critical updates"
            />
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-4 justify-center mt-16">
            <Link
              href="/intelligence"
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg text-white font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
            >
              Launch Dashboard
            </Link>
            <Link
              href="/docs"
              className="px-8 py-4 bg-slate-800 rounded-lg text-white font-semibold text-lg hover:bg-slate-700 transition-all"
            >
              Documentation
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-24 max-w-4xl mx-auto">
            <StatCard value="100+" label="News Sources" />
            <StatCard value="1M+" label="Articles/Hour" />
            <StatCard value="500K+" label="AI Models" />
            <StatCard value="99.99%" label="Uptime SLA" />
          </div>
        </div>
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="p-6 bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 hover:border-purple-500 transition-all hover:transform hover:scale-105">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  )
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl md:text-4xl font-bold text-purple-400">{value}</div>
      <div className="text-gray-400 mt-1">{label}</div>
    </div>
  )
}
