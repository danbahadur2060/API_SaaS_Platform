'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation } from 'react-query'
import { ArrowLeft, Sparkles, Loader2 } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function NewProjectPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)

  const { data: templates, isLoading: loadingTemplates } = useQuery(
    'templates',
    async () => {
      const res = await fetch('/api/templates')
      if (!res.ok) throw new Error('Failed to fetch templates')
      return res.json()
    }
  )

  const createProject = useMutation(
    async () => {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          templateId: selectedTemplate,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to create project')
      }
      return res.json()
    },
    {
      onSuccess: (data) => {
        toast.success('Project created successfully!')
        router.push(`/dashboard/projects/${data.project.id}`)
      },
      onError: (error: Error) => {
        toast.error(error.message)
      },
    }
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) {
      toast.error('Please enter a project name')
      return
    }
    createProject.mutate()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-3 sm:space-x-4">
        <Link
          href="/dashboard/projects"
          className="p-2 hover:bg-gray-100 rounded-lg flex-shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold">Create New Project</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Start building your AI-powered application
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1">
                Project Name *
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
                placeholder="My AI Chatbot"
                required
              />
            </div>
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium mb-1"
              >
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input"
                rows={3}
                placeholder="Describe what your project does..."
              />
            </div>
          </div>
        </div>

        {/* Template Selection */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Choose a Template</h2>
          <p className="text-sm text-gray-600 mb-4">
            Start with a pre-built template or create from scratch
          </p>

          {loadingTemplates ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              {/* Blank Template */}
              <button
                type="button"
                onClick={() => setSelectedTemplate(null)}
                className={`text-left p-4 border-2 rounded-lg transition-colors ${
                  selectedTemplate === null
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">Blank Project</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Start from scratch with custom configuration
                    </p>
                  </div>
                  <Sparkles className="w-5 h-5 text-gray-400" />
                </div>
              </button>

              {/* Templates from API */}
              {templates?.templates?.map((template: any) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setSelectedTemplate(template.id)}
                  className={`text-left p-4 border-2 rounded-lg transition-colors ${
                    selectedTemplate === template.id
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{template.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {template.description}
                      </p>
                      {template.category && (
                        <span className="inline-block mt-2 px-2 py-1 text-xs bg-gray-100 rounded">
                          {template.category}
                        </span>
                      )}
                    </div>
                    <Sparkles className="w-5 h-5 text-primary-600" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 sm:gap-4">
          <Link href="/dashboard/projects" className="btn btn-secondary text-center">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createProject.isLoading}
            className="btn btn-primary flex items-center justify-center"
          >
            {createProject.isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Project'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
