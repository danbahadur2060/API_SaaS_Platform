"use client";

import { useQuery, useMutation, useQueryClient } from "react-query";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  Copy,
  Code,
  Settings as SettingsIcon,
  Trash2,
  Save,
  Loader2,
  Send,
} from "lucide-react";
import toast from "react-hot-toast";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const projectId = params?.id as string;

  const [activeTab, setActiveTab] = useState<
    "playground" | "settings" | "embed" | "collaborators"
  >("playground");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [playgroundInput, setPlaygroundInput] = useState("");
  const [playgroundOutput, setPlaygroundOutput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: project, isLoading } = useQuery(
    ["project", projectId],
    async () => {
      const res = await fetch(`/api/projects/${projectId}`);
      if (!res.ok) throw new Error("Failed to fetch project");
      const data = await res.json();
      setName(data.project.name);
      setDescription(data.project.description || "");
      setStatus(data.project.status);
      return data.project;
    }
  );

  const updateProject = useMutation(
    async (updates: any) => {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update project");
      return res.json();
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["project", projectId]);
        toast.success("Project updated successfully");
      },
      onError: () => {
        toast.error("Failed to update project");
      },
    }
  );

  const deleteProject = useMutation(
    async () => {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete project");
      return res.json();
    },
    {
      onSuccess: () => {
        toast.success("Project deleted successfully");
        router.push("/dashboard/projects");
      },
      onError: () => {
        toast.error("Failed to delete project");
      },
    }
  );

  const handleTestAI = async () => {
    if (!playgroundInput.trim()) {
      toast.error("Please enter a message");
      return;
    }

    setIsGenerating(true);
    setPlaygroundOutput("");

    try {
      const res = await fetch(`/api/projects/${projectId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: playgroundInput,
            },
          ],
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to generate response");
      }

      const data = await res.json();
      setPlaygroundOutput(data.content);
      toast.success("Response generated!");
    } catch (error: any) {
      toast.error(error.message);
      setPlaygroundOutput(`Error: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveSettings = () => {
    updateProject.mutate({
      name,
      description,
      status,
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Project not found</p>
        <Link href="/dashboard/projects" className="btn btn-primary">
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1">
          <Link
            href="/dashboard/projects"
            className="p-2 hover:bg-gray-100 rounded-lg flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-2xl font-bold truncate">
              {project.name}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 truncate">
              {project.description || "No description"}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 self-start sm:self-center">
          <span
            className={`px-3 py-1 text-xs sm:text-sm font-medium rounded-full whitespace-nowrap ${
              project.status === "ACTIVE"
                ? "bg-green-100 text-green-800"
                : project.status === "DRAFT"
                ? "bg-gray-100 text-gray-800"
                : project.status === "PAUSED"
                ? "bg-yellow-100 text-yellow-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {project.status}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 overflow-x-auto">
        <div className="flex space-x-4 sm:space-x-8 min-w-max">
          <button
            onClick={() => setActiveTab("playground")}
            className={`pb-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
              activeTab === "playground"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <Play className="w-4 h-4 inline mr-2" />
            Playground
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "settings"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <SettingsIcon className="w-4 h-4 inline mr-2" />
            Settings
          </button>
          <button
            onClick={() => setActiveTab("embed")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "embed"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <Code className="w-4 h-4 inline mr-2" />
            Embed
          </button>
          <button
            onClick={() => setActiveTab("collaborators")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "collaborators"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            👥 Collaborators
          </button>
        </div>
      </div>

      {/* Playground Tab */}
      {activeTab === "playground" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Input</h2>
            <textarea
              value={playgroundInput}
              onChange={(e) => setPlaygroundInput(e.target.value)}
              className="input min-h-[300px] font-mono text-sm"
              placeholder="Enter your message here..."
              disabled={isGenerating}
            />
            <button
              onClick={handleTestAI}
              disabled={isGenerating || project.status !== "ACTIVE"}
              className="btn btn-primary mt-4 w-full"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <span className="flex items-center justify-center gap-1">
                    <Send className="w-5 h-5 mr-2" />
                    Generate Response
                  </span>
                </>
              )}
            </button>
            {project.status !== "ACTIVE" && (
              <p className="text-sm text-yellow-600 mt-2">
                ⚠️ Project must be ACTIVE to test AI completions
              </p>
            )}
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Output</h2>
              {playgroundOutput && (
                <button
                  onClick={() => copyToClipboard(playgroundOutput)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                  title="Copy to clipboard"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="min-h-[300px] p-4 bg-gray-50 rounded-lg border border-gray-200 font-mono text-sm whitespace-pre-wrap">
              {playgroundOutput || "Response will appear here..."}
            </div>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === "settings" && (
        <div className="max-w-2xl">
          <div className="card space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4">Project Settings</h2>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Project Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="input"
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="PAUSED">Paused</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between pt-4 border-t gap-3 sm:gap-0">
              <button
                onClick={() => {
                  if (
                    confirm("Are you sure you want to delete this project?")
                  ) {
                    deleteProject.mutate();
                  }
                }}
                disabled={deleteProject.isLoading}
                className="btn bg-red-600 text-white hover:bg-red-700 flex items-center justify-center"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Project
              </button>
              <button
                onClick={handleSaveSettings}
                disabled={updateProject.isLoading}
                className="btn btn-primary flex items-center justify-center"
              >
                {updateProject.isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Embed Tab */}
      {activeTab === "embed" && (
        <div className="max-w-2xl space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">API Key</h2>
            <p className="text-sm text-gray-600 mb-4">
              Use this API key to make requests to your project
            </p>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={project.apiKey}
                readOnly
                className="input font-mono text-sm"
              />
              <button
                onClick={() => copyToClipboard(project.apiKey)}
                className="btn btn-secondary"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Embed Code</h2>
            <p className="text-sm text-gray-600 mb-4">
              Add this code to your website to embed the AI widget
            </p>
            <div className="relative">
              <pre className="p-4 bg-gray-900 text-gray-100 rounded-lg overflow-x-auto text-sm">
                <code>{project.embedCode}</code>
              </pre>
              <button
                onClick={() => copyToClipboard(project.embedCode)}
                className="absolute top-2 right-2 p-2 bg-gray-800 hover:bg-gray-700 rounded"
              >
                <Copy className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold mb-4">API Endpoint</h2>
            <p className="text-sm text-gray-600 mb-4">
              Make POST requests to this endpoint with your API key
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  URL
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={`${
                      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
                    }/api/projects/${project.id}/complete`}
                    readOnly
                    className="input font-mono text-sm"
                  />
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `${
                          process.env.NEXT_PUBLIC_APP_URL ||
                          "http://localhost:3000"
                        }/api/projects/${project.id}/complete`
                      )
                    }
                    className="btn btn-secondary"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Example cURL
                </label>
                <div className="relative">
                  <pre className="p-4 bg-gray-900 text-gray-100 rounded-lg overflow-x-auto text-xs">
                    <code>{`curl -X POST ${
                      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
                    }/api/projects/${project.id}/complete \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${project.apiKey}" \\
  -d '{
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'`}</code>
                  </pre>
                  <button
                    onClick={() =>
                      copyToClipboard(`curl -X POST ${
                        process.env.NEXT_PUBLIC_APP_URL ||
                        "http://localhost:3000"
                      }/api/projects/${project.id}/complete \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${project.apiKey}" \\
  -d '{
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'`)
                    }
                    className="absolute top-2 right-2 p-2 bg-gray-800 hover:bg-gray-700 rounded"
                  >
                    <Copy className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collaborators Tab */}
      {activeTab === "collaborators" && (
        <Collaborators projectId={projectId} />
      )}
    </div>
  );
}

function Collaborators({ projectId }: { projectId: string }) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery(["members", projectId], async () => {
    const res = await fetch(`/api/projects/${projectId}/members`);
    if (!res.ok) throw new Error("Failed to load members");
    return res.json();
  });
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"ADMIN" | "EDITOR" | "VIEWER">("EDITOR");

  const addMember = useMutation(
    async () => {
      const res = await fetch(`/api/projects/${projectId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      if (!res.ok) throw new Error("Failed to add member");
      return res.json();
    },
    {
      onSuccess: () => {
        setEmail("");
        qc.invalidateQueries(["members", projectId]);
      },
    }
  );

  const removeMember = useMutation(
    async (mEmail: string) => {
      const res = await fetch(`/api/projects/${projectId}/members?email=${encodeURIComponent(mEmail)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove member");
      return res.json();
    },
    {
      onSuccess: () => qc.invalidateQueries(["members", projectId]),
    }
  );

  const updateRole = useMutation(
    async ({ mEmail, role }: { mEmail: string; role: "ADMIN" | "EDITOR" | "VIEWER" }) => {
      const res = await fetch(`/api/projects/${projectId}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: mEmail, role }),
      });
      if (!res.ok) throw new Error("Failed to update role");
      return res.json();
    },
    {
      onSuccess: () => qc.invalidateQueries(["members", projectId]),
    }
  );

  return (
    <div className="max-w-2xl space-y-6">
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Add collaborator</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input className="input sm:col-span-2" placeholder="email@domain.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <select className="input" value={role} onChange={(e) => setRole(e.target.value as any)}>
            <option value="ADMIN">Admin</option>
            <option value="EDITOR">Editor</option>
            <option value="VIEWER">Viewer</option>
          </select>
        </div>
        <div className="flex justify-end mt-3">
          <button className="btn btn-primary" onClick={() => addMember.mutate()} disabled={!email || addMember.isLoading}>Add</button>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Collaborators</h2>
        {isLoading ? (
          <div className="flex items-center justify-center py-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
          </div>
        ) : data?.members?.length ? (
          <div className="space-y-3">
            {data.members.map((m: any) => (
              <div key={m.email} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-sm">{m.email}</p>
                  <p className="text-xs text-gray-600">{m.role}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select className="input text-sm" value={m.role} onChange={(e) => updateRole.mutate({ mEmail: m.email, role: e.target.value as any })}>
                    <option value="ADMIN">Admin</option>
                    <option value="EDITOR">Editor</option>
                    <option value="VIEWER">Viewer</option>
                  </select>
                  <button className="btn btn-secondary" onClick={() => removeMember.mutate(m.email)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-600">No collaborators yet</p>
        )}
      </div>
    </div>
  );
}
