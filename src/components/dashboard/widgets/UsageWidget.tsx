"use client";

import React from "react";
import { useQuery } from "react-query";

export default function UsageWidget({ compact }: { compact?: boolean }) {
  const { data, isLoading } = useQuery("usage-summary", async () => {
    const res = await fetch("/api/usage/summary");
    if (!res.ok) throw new Error("Failed to load usage");
    return res.json();
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  const apiUsed = data?.usage?.apiCallsMonth || 0;
  const apiLimit = data?.limits?.apiCalls || 0;
  const apiPct = apiLimit > 0 ? Math.min(100, Math.round((apiUsed / apiLimit) * 100)) : 0;

  const projects = data?.usage?.projectsCount || 0;
  const projLimit = data?.limits?.projects === -1 ? Infinity : data?.limits?.projects || 0;
  const projPct = Number.isFinite(projLimit) && projLimit > 0 ? Math.min(100, Math.round((projects / projLimit) * 100)) : 0;

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3">Usage This Month</h3>
      <div className="space-y-4">
        <Meter label="API Calls" value={apiUsed} total={apiLimit} pct={apiPct} />
        <Meter label="Projects" value={projects} total={projLimit} pct={projPct} infinite={data?.limits?.projects === -1} />
      </div>
    </div>
  );
}

function Meter({ label, value, total, pct, infinite = false }: { label: string; value: number; total: number; pct: number; infinite?: boolean }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm text-gray-600">
          {value.toLocaleString()} / {infinite ? '∞' : (total || 0).toLocaleString()}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div className={`h-2 rounded-full ${pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-yellow-500' : 'bg-primary-600'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
