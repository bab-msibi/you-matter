"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { getReports, resolveReport, getAdminStats, banUser, removePost } from "@/app/actions/moderation";

export default function AdminPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<{
    totalUsers: number;
    totalPosts: number;
    pendingReports: number;
    recentLogs: { id: number; action: string; targetId: string; targetType: string; createdAt: Date }[];
  } | null>(null);
  const [reports, setReports] = useState<
    { id: number; reporterId: string; targetId: string; targetType: string; reason: string; status: string; createdAt: Date }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"overview" | "reports" | "logs">("overview");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const statsResult = await getAdminStats();
    if ("data" in statsResult && statsResult.data) {
      setStats(statsResult.data);
    }
    const reportsResult = await getReports();
    if ("data" in reportsResult && reportsResult.data) {
      setReports(reportsResult.data);
    }
    setLoading(false);
  };

  const handleResolve = async (reportId: number, action: string) => {
    await resolveReport(reportId, action);
    loadData();
  };

  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="text-4xl mb-4">🔒</div>
        <h1 className="font-display text-2xl font-bold mb-2">Admin Access Required</h1>
        <p className="text-muted text-sm mb-6">Please sign in with an admin account.</p>
        <Link
          href="/auth/signin"
          className="inline-flex px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-full"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <h1 className="font-display text-3xl font-bold mb-6">🛡️ Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-card-bg rounded-xl border border-border p-1 w-fit">
        {[
          { id: "overview", label: "Overview" },
          { id: "reports", label: "Reports" },
          { id: "logs", label: "Activity Logs" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id
                ? "bg-primary text-white"
                : "text-foreground/60 hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-border rounded-2xl" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Overview */}
          {tab === "overview" && stats && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { label: "Total Users", value: stats.totalUsers, icon: "👥", color: "from-primary/10 to-primary/5" },
                  { label: "Total Posts", value: stats.totalPosts, icon: "📝", color: "from-secondary/10 to-secondary/5" },
                  { label: "Pending Reports", value: stats.pendingReports, icon: "🚨", color: "from-red-100/50 to-red-50/30" },
                ].map((stat, i) => (
                  <div
                    key={i}
                    className={`bg-gradient-to-br ${stat.color} rounded-2xl border border-border p-6`}
                  >
                    <div className="text-2xl mb-2">{stat.icon}</div>
                    <p className="font-display text-3xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reports */}
          {tab === "reports" && (
            <div className="space-y-3">
              {reports.length > 0 ? (
                reports.map((report) => (
                  <div key={report.id} className="bg-card-bg rounded-xl border border-border p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            report.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : report.status === "resolved"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                            {report.status}
                          </span>
                          <span className="text-xs text-muted">{report.targetType}</span>
                        </div>
                        <p className="text-sm font-medium mb-1">Target: {report.targetId}</p>
                        <p className="text-sm text-foreground/70">{report.reason}</p>
                        <p className="text-xs text-muted mt-2">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {report.status === "pending" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleResolve(report.id, "resolved")}
                            className="px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                          >
                            Resolve
                          </button>
                          <button
                            onClick={() => handleResolve(report.id, "dismissed")}
                            className="px-3 py-1.5 text-xs bg-border rounded-lg hover:bg-border/80 transition-colors"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-card-bg rounded-2xl border border-border">
                  <div className="text-3xl mb-3">✅</div>
                  <p className="text-muted text-sm">No reports to review</p>
                </div>
              )}
            </div>
          )}

          {/* Activity Logs */}
          {tab === "logs" && stats && (
            <div className="bg-card-bg rounded-2xl border border-border overflow-hidden">
              {stats.recentLogs.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-background/50">
                      <th className="text-left p-4 font-medium text-muted">Action</th>
                      <th className="text-left p-4 font-medium text-muted">Target</th>
                      <th className="text-left p-4 font-medium text-muted">Type</th>
                      <th className="text-left p-4 font-medium text-muted">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentLogs.map((log) => (
                      <tr key={log.id} className="border-b border-border/50 hover:bg-primary/5">
                        <td className="p-4">{log.action}</td>
                        <td className="p-4 font-mono text-xs">{log.targetId}</td>
                        <td className="p-4">{log.targetType}</td>
                        <td className="p-4 text-muted">
                          {new Date(log.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted text-sm">No activity logs yet</p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
