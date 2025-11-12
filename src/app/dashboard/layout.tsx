"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  Bot,
  LayoutDashboard,
  FolderKanban,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  Search,
  Plus,
  BarChart3,
  KeyRound,
  PanelsTopLeft,
  BookOpenText,
  Code2,
} from "lucide-react";
import { useState, useEffect } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Projects", href: "/dashboard/projects", icon: FolderKanban },
    { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { name: "API Keys", href: "/dashboard/api-keys", icon: KeyRound },
    { name: "Templates", href: "/dashboard/templates", icon: PanelsTopLeft },
    { name: "Playground", href: "/dashboard/playground", icon: Code2 },
    { name: "Billing", href: "/dashboard/billing", icon: CreditCard },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
    { name: "Help", href: "/dashboard/help", icon: BookOpenText },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 text-gray-800">
      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-gray-600 bg-opacity-75"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 flex flex-col w-64 bg-gray-200/13 shadow-lg">
            <SidebarContent
              navigation={navigation}
              pathname={pathname}
              session={session}
            />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-72 bg-white/60 backdrop-blur-sm border-r">
        <SidebarContent
          navigation={navigation}
          pathname={pathname}
          session={session}
        />
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <button
                  className="lg:hidden p-2 rounded-md hover:bg-gray-100"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open sidebar"
                >
                  <Menu className="w-6 h-6 text-gray-700" />
                </button>

                <div className="flex items-center gap-3">
                  <Bot className="w-8 h-8 text-primary-600" />
                  <div>
                    <h1 className="text-lg font-semibold">
                      {navigation.find((item) => item.href === pathname)
                        ?.name || "Dashboard"}
                    </h1>
                    <p className="text-xs text-gray-500">
                      Welcome back — manage your projects, billing and account
                      settings.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 px-4">
                <div className="max-w-md mx-auto">
                  <label htmlFor="dashboard-search" className="sr-only">
                    Search
                  </label>
                  <div className="relative text-gray-400 focus-within:text-gray-600">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="w-4 h-4" />
                    </span>
                    <input
                      id="dashboard-search"
                      className="block w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
                      placeholder="Search projects, templates, billing..."
                      type="search"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Link
                  href="/dashboard/projects/new"
                  className="inline-flex items-center gap-2 px-3 py-2 bg-primary-600 text-white text-sm font-medium rounded-md shadow hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-300"
                >
                  <Plus className="w-4 h-4" />
                  New Project
                </Link>

                <div className="flex items-center gap-3">
                  <div className="text-right mr-2 hidden sm:block">
                    <div className="text-xs text-gray-500">Signed in as</div>
                    <div
                      className="text-sm font-medium truncate"
                      style={{ maxWidth: 120 }}
                    >
                      {session.user?.email}
                    </div>
                  </div>
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    title="Sign out"
                    className="flex items-center p-2 rounded-full hover:bg-gray-100"
                  >
                    {session.user?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={session.user.image}
                        alt="avatar"
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center font-medium">
                        {(session.user?.name || session.user?.email || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="py-8 px-4">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({
  navigation,
  pathname,
  session,
}: {
  navigation: any[];
  pathname: string;
  session: any;
}) {
  return (
    <>
      <div className="flex items-center h-20 px-6 border-b">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-primary-50">
            <Bot className="w-7 h-7 text-primary-600" />
          </div>
          <div>
            <div className="text-lg font-semibold">AI SaaS</div>
            <div className="text-xs text-gray-500">Productivity suite</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-6 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg ${
                isActive
                  ? "bg-primary-50 text-primary-600"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Icon className="w-5 h-5 mr-3" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t">
        <div className="flex items-center gap-3">
          {session.user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={session.user.image}
              alt="avatar"
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary-600 text-white flex items-center justify-center font-medium">
              {(session.user?.name || session.user?.email || "U")
                .charAt(0)
                .toUpperCase()}
            </div>
          )}
          <div>
            <div className="text-sm font-medium text-gray-900 truncate">
              {session.user?.name || session.user?.email}
            </div>
            <div className="text-xs text-gray-500">Account</div>
          </div>
        </div>
      </div>
    </>
  );
}
