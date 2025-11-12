'use client'

import { useQuery, useMutation, useQueryClient } from 'react-query'
import Link from 'next/link'
import { Plus, Search, Trash2, Edit, Play, Pause } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function ProjectsPage() {
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')

  const { data, isLoading } = useQuery('projects', async () => {
    const res = await fetch('/api/projects')
    if (!res.ok) throw new Error('Failed to fetch projects')
    return res.json()
  })

  const deleteProject = useMutation(
    async (projectId: string) => {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete project')
      return res.json()
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('projects')
        toast.success('Project deleted successfully')
      },
      onError: () => {
        toast.error('Failed to delete project')
      },
    }
  )

  const updateProjectStatus = useMutation(
    async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error('Failed to update project')
      return res.json()
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('projects')
        toast.success('Project updated successfully')
      },
      onError: () => {
        toast.error('Failed to update project')
      },
    }
  )

  const projects = data?.projects || []
  const filteredProjects = projects.filter((project: any) =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Projects</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Manage your AI projects and deployments
          </p>
        </div>
        <Link href="/dashboard/projects/new" className="btn btn-primary flex items-center justify-center whitespace-nowrap">
          <Plus className="w-5 h-5 mr-2" />
          <span className="hidden sm:inline">New Project</span>
          <span className="sm:hidden">New</span>
        </Link>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-10"
          />
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project: any) => (
            <div key={project.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <Link
                    href={`/dashboard/projects/${project.id}`}
                    className="text-lg font-semibold hover:text-primary-600"
                  >
                    {project.name}
                  </Link>
                  <p className="text-sm text-gray-600 mt-1">
                    {project.description || 'No description'}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 text-xs font-medium rounded-full ${
                    project.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800'
                      : project.status === 'DRAFT'
                      ? 'bg-gray-100 text-gray-800'
                      : project.status === 'PAUSED'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {project.status}
                </span>
              </div>

              {project.template && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600">Template</p>
                  <p className="text-sm font-medium">{project.template.name}</p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-4 border-t gap-3 sm:gap-0">
                <div className="text-sm text-gray-600">
                  {project._count?.usageRecords || 0} API calls
                </div>
                <div className="flex items-center space-x-2 justify-end">
                  {project.status === 'ACTIVE' ? (
                    <button
                      onClick={() =>
                        updateProjectStatus.mutate({
                          id: project.id,
                          status: 'PAUSED',
                        })
                      }
                      className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg"
                      title="Pause"
                    >
                      <Pause className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        updateProjectStatus.mutate({
                          id: project.id,
                          status: 'ACTIVE',
                        })
                      }
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                      title="Activate"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  )}
                  <Link
                    href={`/dashboard/projects/${project.id}`}
                    className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => {
                      if (
                        confirm('Are you sure you want to delete this project?')
                      ) {
                        deleteProject.mutate(project.id)
                      }
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <p className="text-gray-600 mb-4">
            {searchQuery ? 'No projects found' : 'No projects yet'}
          </p>
          {!searchQuery && (
            <Link href="/dashboard/projects/new" className="btn btn-primary">
              <Plus className="w-5 h-5 mr-2" />
              Create Your First Project
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
