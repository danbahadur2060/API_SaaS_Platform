'use client'

import { useSession } from 'next-auth/react'
import { useState } from 'react'
import { User, Key, Bell } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { data: session } = useSession()
  const [name, setName] = useState(session?.user?.name || '')
  const [email, setEmail] = useState(session?.user?.email || '')

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    // This would typically make an API call to update user profile
    toast.success('Settings saved successfully!')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">Settings</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">
          Manage your account settings and preferences
        </p>
      </div>

      {/* Profile Settings */}
      <div className="card">
        <div className="flex items-center space-x-3 mb-6">
          <User className="w-6 h-6 text-primary-600" />
          <h2 className="text-xl font-semibold">Profile Information</h2>
        </div>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-1">
              Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              disabled
            />
            <p className="text-xs text-gray-500 mt-1">
              Email cannot be changed
            </p>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="btn btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </div>

      {/* API Keys */}
      <div className="card">
        <div className="flex items-center space-x-3 mb-6">
          <Key className="w-6 h-6 text-primary-600" />
          <h2 className="text-xl font-semibold">API Configuration</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              OpenAI API Key
            </label>
            <input
              type="password"
              placeholder="sk-..."
              className="input"
              disabled
            />
            <p className="text-xs text-gray-500 mt-1">
              Configure in environment variables
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Anthropic API Key
            </label>
            <input
              type="password"
              placeholder="sk-ant-..."
              className="input"
              disabled
            />
            <p className="text-xs text-gray-500 mt-1">
              Configure in environment variables
            </p>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="card">
        <div className="flex items-center space-x-3 mb-6">
          <Bell className="w-6 h-6 text-primary-600" />
          <h2 className="text-xl font-semibold">Notifications</h2>
        </div>
        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-sm text-gray-600">
                Receive email updates about your projects
              </p>
            </div>
            <input type="checkbox" className="w-4 h-4" defaultChecked />
          </label>
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium">Usage Alerts</p>
              <p className="text-sm text-gray-600">
                Get notified when approaching usage limits
              </p>
            </div>
            <input type="checkbox" className="w-4 h-4" defaultChecked />
          </label>
          <label className="flex items-center justify-between">
            <div>
              <p className="font-medium">Marketing Emails</p>
              <p className="text-sm text-gray-600">
                Receive product updates and tips
              </p>
            </div>
            <input type="checkbox" className="w-4 h-4" />
          </label>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card border-red-200">
        <h2 className="text-xl font-semibold text-red-600 mb-4">
          Danger Zone
        </h2>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-red-50 rounded-lg gap-3 sm:gap-4">
            <div className="flex-1">
              <p className="font-medium text-red-900">Delete Account</p>
              <p className="text-sm text-red-700">
                Permanently delete your account and all data
              </p>
            </div>
            <button className="btn bg-red-600 text-white hover:bg-red-700 whitespace-nowrap">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
