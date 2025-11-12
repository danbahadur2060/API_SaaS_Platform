'use client'

import { useState, useEffect } from 'react'
import { Key, Plus, Trash2, Copy, RefreshCw, Shield, Calendar, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface APIKey {
  id: string
  name: string
  key: string
  scopes: string[]
  rateLimit: number
  expiresAt: string | null
  createdAt: string
  lastUsed: string | null
  isActive: boolean
}

export default function APIKeyManagement() {
  const [keys, setKeys] = useState<APIKey[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newKey, setNewKey] = useState({
    name: '',
    scopes: ['read', 'write'],
    rateLimit: 100,
    expiresIn: '90', // days
  })

  useEffect(() => {
    fetchAPIKeys()
  }, [])

  const fetchAPIKeys = async () => {
    try {
      const response = await fetch('/api/api-keys')
      if (response.ok) {
        const data = await response.json()
        setKeys(data.keys || [])
      }
    } catch (error) {
      console.error('Failed to fetch API keys:', error)
      toast.error('Failed to load API keys')
    } finally {
      setLoading(false)
    }
  }

  const createAPIKey = async () => {
    try {
      const response = await fetch('/api/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newKey),
      })

      if (response.ok) {
        const data = await response.json()
        setKeys([...keys, data.key])
        setShowCreateModal(false)
        setNewKey({ name: '', scopes: ['read', 'write'], rateLimit: 100, expiresIn: '90' })
        toast.success('API key created successfully')
        
        // Show the new key
        toast.success(`New key: ${data.key.key}`, { duration: 10000 })
      } else {
        toast.error('Failed to create API key')
      }
    } catch (error) {
      console.error('Error creating API key:', error)
      toast.error('An error occurred')
    }
  }

  const deleteAPIKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to delete this API key? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/api-keys/${keyId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setKeys(keys.filter((k) => k.id !== keyId))
        toast.success('API key deleted')
      } else {
        toast.error('Failed to delete API key')
      }
    } catch (error) {
      console.error('Error deleting API key:', error)
      toast.error('An error occurred')
    }
  }

  const rotateAPIKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to rotate this API key? The old key will no longer work.')) {
      return
    }

    try {
      const response = await fetch(`/api/api-keys/${keyId}/rotate`, {
        method: 'POST',
      })

      if (response.ok) {
        const data = await response.json()
        setKeys(keys.map((k) => (k.id === keyId ? data.key : k)))
        toast.success('API key rotated successfully')
        toast.success(`New key: ${data.key.key}`, { duration: 10000 })
      } else {
        toast.error('Failed to rotate API key')
      }
    } catch (error) {
      console.error('Error rotating API key:', error)
      toast.error('An error occurred')
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  const maskKey = (key: string) => {
    if (!key || key.length < 12) return key
    return `${key.substring(0, 12)}...${key.substring(key.length - 4)}`
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const isExpiringSoon = (expiresAt: string | null) => {
    if (!expiresAt) return false
    const daysUntilExpiry = Math.ceil(
      (new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    )
    return daysUntilExpiry > 0 && daysUntilExpiry <= 7
  }

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false
    return new Date(expiresAt) < new Date()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">API Key Management</h2>
          <p className="text-gray-600 mt-1">Manage your API keys and access control</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create API Key
        </button>
      </div>

      {/* API Keys List */}
      <div className="space-y-4">
        {keys.length === 0 ? (
          <div className="card text-center py-12">
            <Key className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No API keys found</p>
            <p className="text-sm text-gray-500 mt-1">Create your first API key to get started</p>
          </div>
        ) : (
          keys.map((key) => (
            <div
              key={key.id}
              className={`card ${isExpired(key.expiresAt) ? 'border-red-200 bg-red-50' : ''}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Key className="w-5 h-5 text-gray-400" />
                    <h3 className="text-lg font-semibold">{key.name}</h3>
                    {!key.isActive && (
                      <span className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded">
                        Inactive
                      </span>
                    )}
                    {isExpired(key.expiresAt) && (
                      <span className="px-2 py-1 text-xs bg-red-200 text-red-700 rounded flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Expired
                      </span>
                    )}
                    {isExpiringSoon(key.expiresAt) && !isExpired(key.expiresAt) && (
                      <span className="px-2 py-1 text-xs bg-yellow-200 text-yellow-700 rounded flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Expiring Soon
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <code className="bg-gray-100 px-3 py-1 rounded text-sm font-mono">
                        {maskKey(key.key)}
                      </code>
                      <button
                        onClick={() => copyToClipboard(key.key)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Shield className="w-4 h-4" />
                        <span>
                          Scopes: {key.scopes.join(', ') || 'None'}
                        </span>
                      </div>
                      <div>
                        Rate Limit: {key.rateLimit} req/min
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>
                          Expires: {formatDate(key.expiresAt)}
                        </span>
                      </div>
                    </div>

                    <div className="text-sm text-gray-500">
                      Created: {formatDate(key.createdAt)} • Last used: {formatDate(key.lastUsed)}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => rotateAPIKey(key.id)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Rotate key"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteAPIKey(key.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete key"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create API Key Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Create New API Key</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Key Name</label>
                <input
                  type="text"
                  value={newKey.name}
                  onChange={(e) => setNewKey({ ...newKey, name: e.target.value })}
                  className="input"
                  placeholder="e.g., Production API Key"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Scopes</label>
                <div className="space-y-2">
                  {['read', 'write', 'delete', 'admin'].map((scope) => (
                    <label key={scope} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newKey.scopes.includes(scope)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewKey({ ...newKey, scopes: [...newKey.scopes, scope] })
                          } else {
                            setNewKey({
                              ...newKey,
                              scopes: newKey.scopes.filter((s) => s !== scope),
                            })
                          }
                        }}
                      />
                      <span className="text-sm capitalize">{scope}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Rate Limit (requests per minute)
                </label>
                <input
                  type="number"
                  value={newKey.rateLimit}
                  onChange={(e) => setNewKey({ ...newKey, rateLimit: parseInt(e.target.value) })}
                  className="input"
                  min="1"
                  max="1000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Expires In</label>
                <select
                  value={newKey.expiresIn}
                  onChange={(e) => setNewKey({ ...newKey, expiresIn: e.target.value })}
                  className="input"
                >
                  <option value="30">30 days</option>
                  <option value="90">90 days</option>
                  <option value="180">180 days</option>
                  <option value="365">1 year</option>
                  <option value="0">Never</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={createAPIKey} className="btn btn-primary flex-1">
                Create Key
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
