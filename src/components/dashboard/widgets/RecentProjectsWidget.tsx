"use client";

import Link from "next/link";
import React from "react";
import { useQuery } from "react-query";

export default function RecentProjectsWidget({ compact }: { compact?: boolean }) {
  const { data: projects } = useQuery("projects", async () => {
    const res = await fetch("/api/projects");
    return res.json();
  });

  const items = projects?.projects?.slice(0, 5) || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Recent Projects</h3>
        <Link href="/dashboard/projects" className="text-primary-600 hover:text-primary-700 text-sm">
          View all
        </Link>
      </div>
      {items.length > 0 ? (
        <div className="space-y-2">
          {items.map((project: any) => (
            <Link
              key={project.id}
              href={`/dashboard/projects/${project.id}`}
              className="block p-3 border rounded-lg hover:border-primary-500 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="min-w-0 mr-3">
                  <p className="font-medium truncate">{project.name}</p>
                  <p className="text-xs text-gray-600 truncate">
                    {project.description || "No description"}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 text-[10px] font-medium rounded-full whitespace-nowrap ${
                    project.status === "ACTIVE"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {project.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-600 text-sm mb-2">No projects yet</p>
          <Link href="/dashboard/projects/new" className="btn btn-primary btn-sm">
            Create your first project
          </Link>
        </div>
      )}
    </div>
  );
}
