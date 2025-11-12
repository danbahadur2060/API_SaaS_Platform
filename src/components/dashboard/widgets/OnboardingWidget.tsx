"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Rocket, KeyRound, BarChart3, CreditCard } from "lucide-react";
import { useQuery } from "react-query";

export default function OnboardingWidget({ compact }: { compact?: boolean }) {
  const { data: projects } = useQuery("projects", async () => (await fetch("/api/projects")).json());
  const { data: subscription } = useQuery("subscription", async () => {
    const res = await fetch("/api/billing/subscription");
    return res.ok ? res.json() : null;
  });
  const { data: apiKeys } = useQuery("api-keys", async () => {
    const res = await fetch("/api/api-keys");
    return res.ok ? res.json() : { keys: [] };
  });

  const state = {
    hasProject: (projects?.projects?.length || 0) > 0,
    hasApiKey: (apiKeys?.keys?.length || 0) > 0,
    hasSubscription: !!subscription,
    viewedAnalytics: false,
  };

  const steps = useMemo(
    () => [
      {
        label: "Create your first project",
        done: state.hasProject,
        href: "/dashboard/projects/new",
      },
      {
        label: "Create an API key",
        done: state.hasApiKey,
        href: "/dashboard/api-keys",
      },
      {
        label: "Explore analytics",
        done: state.viewedAnalytics,
        href: "/dashboard/analytics",
      },
      {
        label: "Review billing plan",
        done: state.hasSubscription,
        href: "/dashboard/billing",
      },
    ],
    [state]
  );

  const completed = steps.filter((s) => s.done).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Getting Started</h3>
        <span className="text-sm text-gray-600">{completed}/{steps.length} completed</span>
      </div>
      <div className="space-y-2">
        {steps.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`flex items-center justify-between p-3 rounded-lg border ${
              s.done ? "bg-green-50 border-green-200" : "bg-white hover:border-primary-400"
            }`}
          >
            <div className="flex items-center gap-3">
              {s.done ? (
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              ) : (
                <Circle className="w-5 h-5 text-gray-400" />
              )}
              <span className={`text-sm ${s.done ? "text-green-700" : "text-gray-800"}`}>{s.label}</span>
            </div>
            {!s.done && (
              <span className="text-xs text-primary-600">Go</span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
