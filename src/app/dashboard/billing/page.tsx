"use client";

import { useQuery, useMutation } from "react-query";
import { Check, CreditCard, Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";

// Define STRIPE_PLANS inline to avoid server-side imports
const STRIPE_PLANS = {
  FREE: {
    name: "Free",
    price: 0,
    limits: {
      apiCalls: 100,
      projects: 1,
    },
  },
  STARTER: {
    name: "Starter",
    price: 29,
    limits: {
      apiCalls: 10000,
      projects: 5,
    },
  },
  PRO: {
    name: "Pro",
    price: 99,
    limits: {
      apiCalls: 100000,
      projects: 20,
    },
  },
  ENTERPRISE: {
    name: "Enterprise",
    price: 499,
    limits: {
      apiCalls: 1000000,
      projects: -1,
    },
  },
};

export default function BillingPage() {
  const searchParams = useSearchParams();
  const success = searchParams?.get("success");
  const canceled = searchParams?.get("canceled");

  useEffect(() => {
    if (success === "true") {
      toast.success("Subscription updated successfully!");
    } else if (canceled === "true") {
      toast.error("Subscription update canceled");
    }
  }, [success, canceled]);

  const { data: subscription, isLoading } = useQuery(
    "subscription",
    async () => {
      const res = await fetch("/api/billing/subscription");
      if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error("Failed to fetch subscription");
      }
      return res.json();
    }
  );

  const createCheckout = useMutation(
    async (plan: string) => {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to create checkout");
      }
      const data = await res.json();
      window.location.href = data.url;
    },
    {
      onError: (error: Error) => {
        toast.error(error.message);
      },
    }
  );

  const openPortal = useMutation(
    async () => {
      const res = await fetch("/api/billing/portal", {
        method: "POST",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to open portal");
      }
      const data = await res.json();
      window.location.href = data.url;
    },
    {
      onError: (error: Error) => {
        toast.error(error.message);
      },
    }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const currentPlan = subscription?.plan || "FREE";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">
          Billing & Subscription
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">
          Manage your subscription and payment methods
        </p>
      </div>

      {/* Current Plan */}
      {subscription && (
        <div className="card bg-gradient-to-br from-primary-50 to-blue-50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold mb-2">
                Current Plan
              </h2>
              <p className="text-xl sm:text-2xl font-bold text-primary-600">
                {currentPlan} Plan
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Status:{" "}
                <span
                  className={`font-medium ${
                    subscription.status === "ACTIVE"
                      ? "text-green-600"
                      : "text-yellow-600"
                  }`}
                >
                  {subscription.status}
                </span>
              </p>
              {subscription.currentPeriodEnd && (
                <p className="text-sm text-gray-600 mt-1">
                  Renews on{" "}
                  {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                </p>
              )}
            </div>
            <button
              onClick={() => openPortal.mutate()}
              disabled={openPortal.isLoading}
              className="btn btn-primary"
            >
              {openPortal.isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <span className="flex items-center gap-1">
                    <CreditCard className="w-5 h-5 mr-2" />
                    Manage Billing
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Available Plans */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Available Plans</h2>
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(STRIPE_PLANS).map(([key, plan]) => {
            const isCurrentPlan = key === currentPlan;
            return (
              <div
                key={key}
                className={`card ${
                  isCurrentPlan
                    ? "ring-2 ring-primary-600 shadow-lg"
                    : "hover:shadow-lg transition-shadow"
                }`}
              >
                {key === "STARTER" && (
                  <div className="text-center mb-4">
                    <span className="inline-block bg-primary-600 text-white text-xs px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  <div className="text-3xl font-bold text-primary-600">
                    ${plan.price}
                    <span className="text-lg text-gray-600">/mo</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-6">
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    {plan.limits.apiCalls.toLocaleString()} API calls/month
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    {plan.limits.projects === -1
                      ? "Unlimited"
                      : plan.limits.projects}{" "}
                    project{plan.limits.projects !== 1 ? "s" : ""}
                  </li>
                  {key === "FREE" && (
                    <li className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                      Community support
                    </li>
                  )}
                  {key === "STARTER" && (
                    <>
                      <li className="flex items-center text-sm">
                        <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                        Email support
                      </li>
                      <li className="flex items-center text-sm">
                        <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                        Custom branding
                      </li>
                    </>
                  )}
                  {(key === "PRO" || key === "ENTERPRISE") && (
                    <>
                      <li className="flex items-center text-sm">
                        <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                        Priority support
                      </li>
                      <li className="flex items-center text-sm">
                        <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                        Advanced analytics
                      </li>
                      <li className="flex items-center text-sm">
                        <Check className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                        Team collaboration
                      </li>
                    </>
                  )}
                </ul>

                {isCurrentPlan ? (
                  <button disabled className="btn btn-secondary w-full">
                    Current Plan
                  </button>
                ) : key === "FREE" ? (
                  <button
                    onClick={() => openPortal.mutate()}
                    disabled={openPortal.isLoading}
                    className="btn btn-secondary w-full"
                  >
                    Downgrade
                  </button>
                ) : (
                  <button
                    onClick={() => createCheckout.mutate(key)}
                    disabled={createCheckout.isLoading}
                    className="btn btn-primary w-full"
                  >
                    {createCheckout.isLoading ? (
                      <>
                        <span className="flex items-center justify-center gap-1">
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Loading...
                        </span>
                      </>
                    ) : (
                      "Upgrade"
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Usage Information */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Usage This Month</h2>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">API Calls</span>
              <span className="text-sm text-gray-600">
                0 /{" "}
                {STRIPE_PLANS[
                  currentPlan as keyof typeof STRIPE_PLANS
                ].limits.apiCalls.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full"
                style={{ width: "0%" }}
              ></div>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Projects</span>
              <span className="text-sm text-gray-600">
                0 /{" "}
                {STRIPE_PLANS[currentPlan as keyof typeof STRIPE_PLANS].limits
                  .projects === -1
                  ? "∞"
                  : STRIPE_PLANS[currentPlan as keyof typeof STRIPE_PLANS]
                      .limits.projects}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full"
                style={{ width: "0%" }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
