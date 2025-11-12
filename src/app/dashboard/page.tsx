"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { Plus } from "lucide-react";
import dynamic from "next/dynamic";

const WidgetGrid = dynamic(() => import("@/components/dashboard/WidgetGrid"), {
  ssr: false,
});

export default function DashboardPage() {
  const { data: session } = useSession();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">
            Welcome back, {session?.user?.name || "User"}!
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Customize your dashboard widgets and layout
          </p>
        </div>
        <Link
          href="/dashboard/projects/new"
          className="btn btn-primary flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">New Project</span>
          <span className="sm:hidden">New</span>
        </Link>
      </div>

      <WidgetGrid />
    </div>
  );
}
