"use client";

import React from "react";
import Link from "next/link";
import { Plus, BarChart3, KeyRound } from "lucide-react";

export default function QuickActionsWidget({ compact }: { compact?: boolean }) {
  return (
    <div>
      <h3 className="text-lg font-semibold mb-3">Quick Actions</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Action href="/dashboard/projects/new" label="New Project" icon={<Plus className="w-4 h-4" />} />
        <Action href="/dashboard/analytics" label="Analytics" icon={<BarChart3 className="w-4 h-4" />} />
        <Action href="/dashboard/api-keys" label="API Keys" icon={<KeyRound className="w-4 h-4" />} />
      </div>
    </div>
  );
}

function Action({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-center gap-2 px-3 py-3 border rounded-lg hover:border-primary-500 text-sm"
    >
      {icon}
      {label}
    </Link>
  );
}
