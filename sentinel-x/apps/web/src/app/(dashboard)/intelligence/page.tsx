'use client'

import { useState, useEffect } from 'react'

export default function IntelligenceDashboard() {
  const [metrics, setMetrics] = useState({
    threats: 247,
    sources: 156,
    models: 89,
    predictions: 1024
  })

  const [alerts] = useState([
    { id: 1, priority: 'P0', title: 'GPT-4 Turbo Price Reduction', time: '2 min ago', type: 'critical' },
    { id: 2, priority: 'P1', title: 'Claude 3 Opus New Features', time: '15 min ago', type: 'high' },
    { id: 3, priority: 'P1', title: 'GitHub Trending: AI Framework Spike', time: '23 min ago', type: 'high' },
    { id: 4, priority: 'P2', title: 'Hugging Face: New Llama Variant', time: '1 hour ago', type: 'medium' },
  ])

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setMetrics(prev => ({
        threats: prev.threats + Math.floor(Math.random() * 10 - 5),
        sources: prev.sources + Math.floor(Math.random() * 4 - 2),
        models: prev.models + Math.floor(Math.random() * 2),
        predictions: prev.predictions + Math.floor(Math.random() * 20),
      }))
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              SENTINEL-X
            </h1>
            <span className="text-sm text-gray-400">Intelligence Command</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-400">All Systems Operational</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 space-y-8">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Global Threats"
            value={metrics.threats}
            change="+12%"
            status="critical"
            icon="🔴"
          />
          <MetricCard
            title="Active Sources"
            value={metrics.sources}
            change="+5%"
            status="healthy"
            icon="🟢"
          />
          <MetricCard
            title="AI Models"
            value={metrics.models}
            change="0%"
            status="stable"
            icon="🔵"
          />
          <MetricCard
            title="Predictions"
            value={metrics.predictions}
            change="+23%"
            status="trending"
            icon="🟣"
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Alert Feed */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
              <h2 className="text-xl font-semibold mb-4">Real-Time Intelligence Feed</h2>
              <div className="space-y-3">
                {alerts.map(alert => (
                  <AlertItem key={alert.id} alert={alert} />
                ))}
              </div>
            </div>

            {/* Trending Topics */}
            <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
              <h2 className="text-xl font-semibold mb-4">Trending Topics</h2>
              <div className="space-y-3">
                <TrendingItem topic="AI Safety Regulations" mentions={2450} trend="up" />
                <TrendingItem topic="Open Source LLMs" mentions={1890} trend="up" />
                <TrendingItem topic="Quantum Computing" mentions={1234} trend="neutral" />
                <TrendingItem topic="Cryptocurrency Market" mentions={987} trend="down" />
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Model Status */}
            <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
              <h2 className="text-xl font-semibold mb-4">AI Model Status</h2>
              <div className="space-y-3">
                <ModelStatus name="GPT-4 Turbo" status="operational" latency="45ms" />
                <ModelStatus name="Claude 3 Opus" status="operational" latency="67ms" />
                <ModelStatus name="Gemini Ultra" status="degraded" latency="125ms" />
                <ModelStatus name="Llama 3 70B" status="operational" latency="89ms" />
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-slate-800 rounded-lg border border-slate-700 p-6">
              <h2 className="text-xl font-semibold mb-4">24h Statistics</h2>
              <div className="space-y-3">
                <QuickStat label="Articles Processed" value="2.4M" />
                <QuickStat label="API Calls" value="156K" />
                <QuickStat label="Alerts Sent" value="847" />
                <QuickStat label="Uptime" value="99.99%" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ title, value, change, status, icon }: any) {
  const statusColors = {
    critical: 'border-red-500/50 bg-red-500/10',
    healthy: 'border-green-500/50 bg-green-500/10',
    stable: 'border-blue-500/50 bg-blue-500/10',
    trending: 'border-purple-500/50 bg-purple-500/10'
  }

  const changeColors = {
    critical: 'text-red-400',
    healthy: 'text-green-400',
    stable: 'text-blue-400',
    trending: 'text-purple-400'
  }

  return (
    <div className={`p-6 rounded-lg border ${statusColors[status as keyof typeof statusColors]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-400">{title}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-3xl font-bold mb-1">{value.toLocaleString()}</div>
      <div className={`text-sm ${changeColors[status as keyof typeof changeColors]}`}>
        {change} from last hour
      </div>
    </div>
  )
}

function AlertItem({ alert }: any) {
  const priorityColors = {
    P0: 'bg-red-500/20 text-red-400 border-red-500',
    P1: 'bg-orange-500/20 text-orange-400 border-orange-500',
    P2: 'bg-yellow-500/20 text-yellow-400 border-yellow-500',
    P3: 'bg-blue-500/20 text-blue-400 border-blue-500',
  }

  return (
    <div className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors">
      <span className={`px-2 py-1 text-xs font-semibold rounded border ${priorityColors[alert.priority as keyof typeof priorityColors]}`}>
        {alert.priority}
      </span>
      <div className="flex-1">
        <div className="font-medium">{alert.title}</div>
        <div className="text-xs text-gray-400">{alert.time}</div>
      </div>
      <button className="text-gray-400 hover:text-white">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  )
}

function TrendingItem({ topic, mentions, trend }: any) {
  const trendIcons = {
    up: '📈',
    down: '📉',
    neutral: '➡️'
  }

  return (
    <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
      <div className="flex items-center gap-3">
        <span className="text-xl">{trendIcons[trend as keyof typeof trendIcons]}</span>
        <div>
          <div className="font-medium">{topic}</div>
          <div className="text-xs text-gray-400">{mentions.toLocaleString()} mentions</div>
        </div>
      </div>
    </div>
  )
}

function ModelStatus({ name, status, latency }: any) {
  const statusColors = {
    operational: 'bg-green-500',
    degraded: 'bg-yellow-500',
    outage: 'bg-red-500'
  }

  return (
    <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full ${statusColors[status as keyof typeof statusColors]}`}></div>
        <div className="font-medium">{name}</div>
      </div>
      <div className="text-sm text-gray-400">{latency}</div>
    </div>
  )
}

function QuickStat({ label, value }: any) {
  return (
    <div className="flex items-center justify-between p-2">
      <span className="text-gray-400">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  )
}
