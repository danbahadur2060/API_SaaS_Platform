'use client'

import { useState, useEffect } from 'react'
import { 
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts'
import { 
  TrendingUp, TrendingDown, DollarSign, Activity, 
  Users, Zap, Clock, Target 
} from 'lucide-react'

interface AnalyticsData {
  usageTrends: Array<{ date: string; apiCalls: number; tokens: number }>
  costAnalysis: Array<{ month: string; cost: number; savings: number }>
  modelDistribution: Array<{ name: string; value: number; color: string }>
  performanceMetrics: Array<{ hour: string; latency: number; errors: number }>
  topProjects: Array<{ name: string; calls: number; cost: number }>
}

export default function AdvancedAnalytics() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<AnalyticsData | null>(null)

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/analytics?range=${timeRange}`)
      if (response.ok) {
        const analyticsData = await response.json()
        setData(analyticsData)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // Mock data for demonstration
  const mockData: AnalyticsData = {
    usageTrends: [
      { date: '2024-01-01', apiCalls: 1200, tokens: 45000 },
      { date: '2024-01-02', apiCalls: 1500, tokens: 52000 },
      { date: '2024-01-03', apiCalls: 1800, tokens: 61000 },
      { date: '2024-01-04', apiCalls: 1400, tokens: 48000 },
      { date: '2024-01-05', apiCalls: 2100, tokens: 72000 },
      { date: '2024-01-06', apiCalls: 1900, tokens: 65000 },
      { date: '2024-01-07', apiCalls: 2300, tokens: 78000 },
    ],
    costAnalysis: [
      { month: 'Oct', cost: 245, savings: 55 },
      { month: 'Nov', cost: 312, savings: 78 },
      { month: 'Dec', cost: 289, savings: 61 },
      { month: 'Jan', cost: 425, savings: 95 },
    ],
    modelDistribution: [
      { name: 'GPT-4', value: 45, color: '#3B82F6' },
      { name: 'GPT-3.5', value: 30, color: '#10B981' },
      { name: 'Claude', value: 20, color: '#F59E0B' },
      { name: 'Other', value: 5, color: '#6B7280' },
    ],
    performanceMetrics: [
      { hour: '00:00', latency: 120, errors: 2 },
      { hour: '04:00', latency: 95, errors: 1 },
      { hour: '08:00', latency: 145, errors: 3 },
      { hour: '12:00', latency: 180, errors: 5 },
      { hour: '16:00', latency: 165, errors: 4 },
      { hour: '20:00', latency: 140, errors: 2 },
    ],
    topProjects: [
      { name: 'Customer Support Bot', calls: 5420, cost: 156.80 },
      { name: 'Content Generator', calls: 3210, cost: 98.45 },
      { name: 'Email Assistant', calls: 2890, cost: 76.20 },
      { name: 'Code Helper', calls: 1850, cost: 54.30 },
      { name: 'Research Agent', calls: 1240, cost: 42.15 },
    ],
  }

  const displayData = data || mockData

  const stats = [
    {
      label: 'Total Cost',
      value: '$425.00',
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign,
      color: 'text-green-600',
    },
    {
      label: 'API Calls',
      value: '14,820',
      change: '+23.1%',
      trend: 'up',
      icon: Activity,
      color: 'text-blue-600',
    },
    {
      label: 'Avg Latency',
      value: '142ms',
      change: '-8.3%',
      trend: 'down',
      icon: Clock,
      color: 'text-purple-600',
    },
    {
      label: 'Success Rate',
      value: '99.4%',
      change: '+0.2%',
      trend: 'up',
      icon: Target,
      color: 'text-indigo-600',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Advanced Analytics</h2>
        <div className="flex gap-2">
          {(['7d', '30d', '90d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === range
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span
                className={`text-sm font-medium flex items-center ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {stat.trend === 'up' ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-gray-600">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Usage Trends */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Usage Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={displayData.usageTrends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="apiCalls"
              stroke="#3B82F6"
              fill="#3B82F6"
              fillOpacity={0.6}
              name="API Calls"
            />
            <Area
              yAxisId="right"
              type="monotone"
              dataKey="tokens"
              stroke="#10B981"
              fill="#10B981"
              fillOpacity={0.6}
              name="Tokens"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cost Analysis */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Cost Analysis</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={displayData.costAnalysis}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="cost" fill="#3B82F6" name="Actual Cost" />
              <Bar dataKey="savings" fill="#10B981" name="Savings" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Model Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Model Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={displayData.modelDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {displayData.modelDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={displayData.performanceMetrics}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="latency"
              stroke="#8B5CF6"
              strokeWidth={2}
              name="Latency (ms)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="errors"
              stroke="#EF4444"
              strokeWidth={2}
              name="Errors"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Top Projects */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Top Projects by Usage</h3>
        <div className="space-y-3">
          {displayData.topProjects.map((project, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                <span className="text-lg font-bold text-gray-400">#{index + 1}</span>
                <div>
                  <p className="font-medium">{project.name}</p>
                  <p className="text-sm text-gray-600">{project.calls.toLocaleString()} calls</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-primary-600">${project.cost.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
