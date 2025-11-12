"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Link as LinkIcon, FileText } from "lucide-react";

const DOCS: { title: string; slug: string; content: string }[] = [
  {
    title: "Getting Started",
    slug: "getting-started",
    content:
      "Create an account, sign in, and open the dashboard. Use the Getting Started checklist to create your first project, generate an API key, and review billing.",
  },
  {
    title: "Projects",
    slug: "projects",
    content:
      "Projects group your AI configurations, deployments, and usage. Create a project from a template or from scratch, manage status (Draft/Active/Paused), and view logs.",
  },
  {
    title: "API Keys",
    slug: "api-keys",
    content:
      "Generate and rotate API keys, set scopes (read/write/delete/admin), configure rate limits, and set automatic expiry.",
  },
  {
    title: "Billing",
    slug: "billing",
    content:
      "Choose a plan that matches your usage. Manage subscription via the billing portal, view limits, and track usage.",
  },
  {
    title: "Analytics",
    slug: "analytics",
    content:
      "Understand usage trends, costs, performance metrics, and top projects. Switch between 7/30/90-day ranges.",
  },
  {
    title: "Admin",
    slug: "admin",
    content:
      "Admins can view platform-wide stats and manage users (activate/suspend).",
  },
];

export default function DocsPage() {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    if (!q) return DOCS;
    const s = q.toLowerCase();
    return DOCS.filter((d) => (d.title + " " + d.content).toLowerCase().includes(s));
  }, [q]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Documentation</h1>
        <p className="text-gray-600">Guides to help you ship faster</p>
      </div>

      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search docs..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        {list.map((d) => (
          <article key={d.slug} className="card">
            <h2 className="text-lg font-semibold mb-2">{d.title}</h2>
            <p className="text-gray-700 text-sm mb-3">{d.content}</p>
            <div className="flex items-center gap-3 text-sm">
              <Link href={sectionToRoute(d.slug)} className="text-primary-600 flex items-center gap-1">
                <LinkIcon className="w-4 h-4" /> Open related page
              </Link>
              <span className="text-gray-400">|</span>
              <span className="text-gray-500 flex items-center gap-1">
                <FileText className="w-4 h-4" /> {d.slug}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function sectionToRoute(slug: string) {
  switch (slug) {
    case "projects":
      return "/dashboard/projects";
    case "api-keys":
      return "/dashboard/api-keys";
    case "billing":
      return "/dashboard/billing";
    case "analytics":
      return "/dashboard/analytics";
    case "admin":
      return "/dashboard/admin";
    default:
      return "/dashboard";
  }
}
