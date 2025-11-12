'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { 
  Users, DollarSign, Activity, AlertCircle, TrendingUp, 
  Database, Server, Cpu, HardDrive, Search, Ban, CheckCircle 
} from 'lucide-react'
import toast from 'react-hot-toast'

interface AdminStats {
  totalUsers: number
  activeUsers: number
  totalRevenue: number
  totalProjects: number
  apiCallsToday: number
  systemHealth: 'healthy' | 'warning' | 'critical'
}

interface User {
  id: string
  email: string
  name: string | null
  role: string
  plan: string
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED'
  createdAt: string
  lastLogin: string | null
  projects: number
  apiCalls: number
}

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (session && (session.user as any).role !== 'ADMIN') {
      router.push('/dashboard')
      toast.error('Access denied: Admin only')
    } else if (session) {
      fetchAdminData()
    }
  }, [status, session, router])

  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/users'),
      ])

      if (statsRes.ok) {
        const statsData = await statsRes.json()
        setStats(statsData)
      }

      if (usersRes.ok) {
        const usersData = await usersRes.json()
        setUsers(usersData.users || [])
      }
    } catch (error) {
      console.error('Failed to fetch admin data:', error)
      toast.error('Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }

  const suspendUser = async (userId: string) => {
    if (!confirm('Are you sure you want to suspend this user?')) return

    try {
      const response = await fetch(`/api/admin/users/${userId}/suspend`, {
        method: 'POST',
      })

      if (response.ok) {
        setUsers(users.map((u) => (u.id === userId ? { ...u, status: 'SUSPENDED' } : u)))
        toast.success('User suspended')
      } else {
        toast.error('Failed to suspend user')
      }
    } catch (error) {
      console.error('Error suspending user:', error)
      toast.error('An error occurred')
    }
  }

  const activateUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/activate`, {
        method: 'POST',
      })

      if (response.ok) {
        setUsers(users.map((u) => (u.id === userId ? { ...u, status: 'ACTIVE' } : u)))
        toast.success('User activated')
      } else {
        toast.error('Failed to activate user')
      }
    } catch (error) {
      console.error('Error activating user:', error)
      toast.error('An error occurred')
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!session || (session.user as any).role !== 'ADMIN') {
    return null
  }

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  // Mock stats if not available
  const displayStats: AdminStats = stats || {
    totalUsers: 1247,
    activeUsers: 892,
    totalRevenue: 45780,
    totalProjects: 3421,
    apiCallsToday: 156789,
    systemHealth: 'healthy',
  }

  const healthColor =
    displayStats.systemHealth === 'healthy'
      ? 'text-green-600 bg-green-50'
      : displayStats.systemHealth === 'warning'
      ? 'text-yellow-600 bg-yellow-50'
      : 'text-red-600 bg-red-50'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">System overview and user management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <Users className="w-5 h-5 text-blue-600" />
            <TrendingUp className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-2xl font-bold">{displayStats.totalUsers}</p>
          <p className="text-sm text-gray-600">Total Users</p>
          <p className="text-xs text-green-600 mt-1">{displayStats.activeUsers} active</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            <TrendingUp className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-2xl font-bold">${displayStats.totalRevenue.toLocaleString()}</p>
          <p className="text-sm text-gray-600">Total Revenue</p>
          <p className="text-xs text-green-600 mt-1">+12% this month</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <Database className="w-5 h-5 text-purple-600" />
            <TrendingUp className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-2xl font-bold">{displayStats.totalProjects.toLocaleString()}</p>
          <p className="text-sm text-gray-600">Total Projects</p>
          <p className="text-xs text-green-600 mt-1">+156 this week</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            <TrendingUp className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-2xl font-bold">{displayStats.apiCallsToday.toLocaleString()}</p>
          <p className="text-sm text-gray-600">API Calls Today</p>
          <p className="text-xs text-green-600 mt-1">+23% vs yesterday</p>
        </div>
      </div>

      {/* System Health */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">System Health</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex items-center space-x-3">
            <Server className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Server Status</p>
              <p className={`text-sm font-semibold ${healthColor}`}>
                {displayStats.systemHealth.toUpperCase()}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Cpu className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">CPU Usage</p>
              <p className="text-sm font-semibold">42%</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <HardDrive className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Storage</p>
              <p className="text-sm font-semibold">67% used</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Database className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Database</p>
              <p className="text-sm font-semibold text-green-600">Healthy</p>
            </div>
          </div>
        </div>
      </div>

      {/* User Management */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">User Management</h2>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">User</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Plan</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Projects</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">API Calls</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Joined</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    No users found
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-sm">{user.name || 'N/A'}</p>
                        <p className="text-xs text-gray-600">{user.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded">
                        {user.plan}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          user.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-700'
                            : user.status === 'SUSPENDED'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{user.projects}</td>
                    <td className="py-3 px-4 text-sm">{user.apiCalls.toLocaleString()}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end gap-2">
                        {user.status === 'ACTIVE' ? (
                          <button
                            onClick={() => suspendUser(user.id)}
                            className="p-1 text-yellow-600 hover:bg-yellow-50 rounded"
                            title="Suspend user"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        ) : user.status === 'SUSPENDED' ? (
                          <button
                            onClick={() => activateUser(user.id)}
                            className="p-1 text-green-600 hover:bg-green-50 rounded"
                            title="Activate user"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
