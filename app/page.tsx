"use client";

import { useEffect, useState } from "react";

type Group = {
  id: string;
  name: string;
  url: string;
  state: string;
  city: string;
  status: "pending" | "approved" | "rejected";
  dateJoined: string;
  postCount: number;
  lastPosted: string | null;
};

const STATUS_COLORS = {
  approved: "bg-green-500/20 text-green-400 border border-green-500/30",
  pending: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
  rejected: "bg-red-500/20 text-red-400 border border-red-500/30",
};

const STATUS_DOT = {
  approved: "bg-green-400",
  pending: "bg-yellow-400",
  rejected: "bg-red-400",
};

export default function Home() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [stateFilter, setStateFilter] = useState<string>("all");
  const [updating, setUpdating] = useState<string | null>(null);
  const [editingPost, setEditingPost] = useState<string | null>(null);
  const [postCountInput, setPostCountInput] = useState<string>("");

  useEffect(() => {
    fetch("/api/groups")
      .then((r) => r.json())
      .then((data) => {
        setGroups(data);
        setLoading(false);
      });
  }, []);

  const states = ["all", ...Array.from(new Set(groups.map((g) => g.state))).sort()];

  const filtered = groups.filter((g) => {
    const matchStatus = filter === "all" || g.status === filter;
    const matchState = stateFilter === "all" || g.state === stateFilter;
    return matchStatus && matchState;
  });

  const stats = {
    total: groups.length,
    approved: groups.filter((g) => g.status === "approved").length,
    pending: groups.filter((g) => g.status === "pending").length,
    rejected: groups.filter((g) => g.status === "rejected").length,
    totalPosts: groups.reduce((sum, g) => sum + g.postCount, 0),
  };

  async function updateStatus(id: string, status: "approved" | "rejected" | "pending") {
    setUpdating(id);
    const res = await fetch("/api/groups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const updated = await res.json();
    setGroups((prev) => prev.map((g) => (g.id === id ? updated : g)));
    setUpdating(null);
  }

  async function updatePostCount(id: string, count: number) {
    const lastPosted = count > 0 ? new Date().toISOString().split("T")[0] : null;
    const res = await fetch("/api/groups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, postCount: count, lastPosted }),
    });
    const updated = await res.json();
    setGroups((prev) => prev.map((g) => (g.id === id ? updated : g)));
    setEditingPost(null);
  }

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-sm font-bold">E</div>
          <h1 className="text-2xl font-bold tracking-tight">FB Group Tracker</h1>
        </div>
        <p className="text-gray-400 text-sm ml-11">Egmer Marketing — Facebook Group Outreach Dashboard</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
        {[
          { label: "Total Groups", value: stats.total, color: "text-white" },
          { label: "Approved", value: stats.approved, color: "text-green-400" },
          { label: "Pending", value: stats.pending, color: "text-yellow-400" },
          { label: "Rejected", value: stats.rejected, color: "text-red-400" },
          { label: "Posts Submitted", value: stats.totalPosts, color: "text-blue-400" },
        ].map((s) => (
          <div key={s.label} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-gray-400 text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex gap-1 bg-gray-900 rounded-lg p-1 border border-gray-800">
          {(["all", "approved", "pending", "rejected"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                filter === s ? "bg-gray-700 text-white" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 text-sm text-gray-200 focus:outline-none focus:border-gray-600"
        >
          {states.map((s) => (
            <option key={s} value={s}>
              {s === "all" ? "All States" : s}
            </option>
          ))}
        </select>

        <div className="text-gray-500 text-sm self-center ml-auto">
          {filtered.length} group{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center text-gray-500 py-20">Loading...</div>
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-xs uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Group</th>
                  <th className="text-left px-4 py-3">Location</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Joined</th>
                  <th className="text-left px-4 py-3">Posts</th>
                  <th className="text-left px-4 py-3">Last Posted</th>
                  <th className="text-left px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((group, i) => (
                  <tr
                    key={group.id}
                    className={`border-b border-gray-800/50 hover:bg-gray-800/40 transition-colors ${
                      i === filtered.length - 1 ? "border-b-0" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <a
                        href={group.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-white hover:text-blue-400 transition-colors flex items-center gap-1.5 group"
                      >
                        {group.name}
                        <svg className="w-3 h-3 text-gray-600 group-hover:text-blue-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      <div>{group.city}</div>
                      <div className="text-xs text-gray-600">{group.state}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[group.status]}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[group.status]}`} />
                        {group.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{group.dateJoined}</td>
                    <td className="px-4 py-3">
                      {editingPost === group.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            value={postCountInput}
                            onChange={(e) => setPostCountInput(e.target.value)}
                            className="w-16 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs text-white focus:outline-none"
                            autoFocus
                          />
                          <button
                            onClick={() => updatePostCount(group.id, parseInt(postCountInput) || 0)}
                            className="text-green-400 hover:text-green-300 text-xs px-1"
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => setEditingPost(null)}
                            className="text-gray-500 hover:text-gray-300 text-xs px-1"
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingPost(group.id);
                            setPostCountInput(group.postCount.toString());
                          }}
                          className={`font-semibold hover:text-blue-400 transition-colors ${
                            group.postCount > 0 ? "text-blue-400" : "text-gray-600"
                          }`}
                        >
                          {group.postCount}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {group.lastPosted ? (
                        <span className="text-green-400">{group.lastPosted}</span>
                      ) : (
                        <span className="text-gray-600">Never</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {group.status !== "approved" && (
                          <button
                            onClick={() => updateStatus(group.id, "approved")}
                            disabled={updating === group.id}
                            className="px-2 py-1 rounded text-xs bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                          >
                            Approve
                          </button>
                        )}
                        {group.status !== "rejected" && (
                          <button
                            onClick={() => updateStatus(group.id, "rejected")}
                            disabled={updating === group.id}
                            className="px-2 py-1 rounded text-xs bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}
                        {group.status !== "pending" && (
                          <button
                            onClick={() => updateStatus(group.id, "pending")}
                            disabled={updating === group.id}
                            className="px-2 py-1 rounded text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 hover:bg-yellow-500/20 transition-colors disabled:opacity-50"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="text-center text-gray-600 py-12">No groups match this filter.</div>
          )}
        </div>
      )}

      <p className="text-center text-gray-700 text-xs mt-8">Egmer Marketing — Internal Tool</p>
    </main>
  );
}
