"use client";

import React from "react";
import { Activity, TrendingUp, Zap } from "lucide-react";
import { useQuery } from "react-query";

export default function StatsWidget({ compact }: { compact?: boolean }) {
  const { data: projects } = useQuery("projects", async () => {
    const res = await fetch("/api/projects");
    return res.json();
  });

  const stats = [
    { name: "Total Projects", value: projects?.projects?.length || 0, icon: Activity },
    { name: "API Calls (Month)", value: "2,847", icon: Zap },
    { name: "Active Users", value: "142", icon: TrendingUp },
  ];

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3">Overview</h3>
      <div className={`grid grid-cols-1 ${compact ? "md:grid-cols-3 gap-3" : "md:grid-cols-3 gap-4"}`}>
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.name} className="p-4 rounded-lg border bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">{s.name}</p>
                  <p className="text-2xl font-bold mt-1">{s.value}</p>
                </div>
                <div className="p-2 bg-primary-50 rounded">
                  <Icon className="w-5 h-5 text-primary-600" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
