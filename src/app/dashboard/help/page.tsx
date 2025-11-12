"use client";

import Link from "next/link";

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Help Center</h1>
        <p className="text-gray-600">Quick links and common tasks</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card title="Documentation" href="/docs" desc="Step-by-step guides and concepts" />
        <Card title="Create a Project" href="/dashboard/projects/new" desc="Start with a template or blank" />
        <Card title="Manage API Keys" href="/dashboard/api-keys" desc="Create, rotate and revoke keys" />
        <Card title="Billing & Plans" href="/dashboard/billing" desc="Manage subscription and usage" />
        <Card title="Analytics" href="/dashboard/analytics" desc="Track usage and performance" />
        <Card title="Contact Support" href="#" desc="Coming soon" />
      </div>
    </div>
  );
}

function Card({ title, desc, href }: { title: string; desc: string; href: string }) {
  return (
    <Link href={href} className="card hover:shadow-lg transition-shadow block">
      <h3 className="font-semibold mb-1">{title}</h3>
      <p className="text-sm text-gray-600">{desc}</p>
    </Link>
  );
}
