"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "react-query";

export default function PlanWidget({ compact }: { compact?: boolean }) {
  const { data: subscription } = useQuery("subscription", async () => {
    const res = await fetch("/api/billing/subscription");
    if (!res.ok) return null;
    return res.json();
  });

  return (
    <div className="bg-gradient-to-br from-primary-50 to-blue-50 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold mb-1">Your Plan</h3>
          <p className="text-xl font-bold">{subscription?.plan || "Free"} Plan</p>
          <p className="text-sm text-gray-600">
            {subscription?.status === "ACTIVE" ? "Active" : "Inactive"}
          </p>
        </div>
        <Link href="/dashboard/billing" className="btn btn-primary whitespace-nowrap">
          Manage Billing
        </Link>
      </div>
    </div>
  );
}
