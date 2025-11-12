"use client";

import { useQuery, useMutation } from "react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Search } from "lucide-react";
import toast from "react-hot-toast";
import { useState } from "react";

export default function TemplatesPage() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const { data, isLoading } = useQuery("templates", async () => {
    const res = await fetch("/api/templates?featured=true");
    if (!res.ok) throw new Error("Failed to load templates");
    return res.json();
  });

  const createFromTemplate = useMutation(
    async (templateId: string) => {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: `Project from ${templateId}`, templateId }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to create project");
      }
      return res.json();
    },
    {
      onSuccess: (data) => {
        toast.success("Project created from template");
        router.push(`/dashboard/projects/${data.project.id}`);
      },
      onError: (e: any) => {
        toast.error(e.message);
      },
    }
  );

  const templates = (data?.templates || []).filter((t: any) =>
    q ? `${t.name} ${t.description}`.toLowerCase().includes(q.toLowerCase()) : true
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Templates</h1>
          <p className="text-gray-600">Kickstart with pre-built setups</p>
        </div>
        <Link href="/dashboard/projects/new" className="btn btn-primary">
          <Plus className="w-4 h-4 mr-1" /> New Project
        </Link>
      </div>

      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search templates..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
        </div>
      ) : templates.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t: any) => (
            <div key={t.id} className="card flex flex-col">
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{t.name}</h3>
                <p className="text-sm text-gray-600 mt-1">{t.description}</p>
                {t.category && (
                  <span className="inline-block mt-3 text-xs bg-gray-100 px-2 py-1 rounded">
                    {t.category}
                  </span>
                )}
              </div>
              <button
                className="btn btn-primary mt-4"
                onClick={() => createFromTemplate.mutate(t.id)}
                disabled={createFromTemplate.isLoading}
              >
                {createFromTemplate.isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Use Template"
                )}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">No templates found</div>
      )}
    </div>
  );
}
