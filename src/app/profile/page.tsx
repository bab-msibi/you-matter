"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getProfile, updateProfile } from "@/app/actions/profile";
import Link from "next/link";

export default function ProfilePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<{
    id: string;
    displayName: string;
    bio: string | null;
    email: string | null;
    isAnonymous: boolean | null;
    isAdmin: boolean | null;
    createdAt: Date;
    postsCount: number;
    supportGiven: number;
    supportReceived: number;
  } | null>(null);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    loadProfile();
  }, [session]);

  const loadProfile = async () => {
    const data = await getProfile();
    if (data) {
      setProfile(data);
      setDisplayName(data.displayName);
      setBio(data.bio || "");
    }
    setLoading(false);
  };

  const handleSave = async () => {
    const result = await updateProfile(displayName, bio);
    if (result.success) {
      setEditing(false);
      loadProfile();
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="w-24 h-24 rounded-full bg-border mx-auto" />
          <div className="w-48 h-6 bg-border rounded mx-auto" />
          <div className="w-64 h-4 bg-border rounded mx-auto" />
        </div>
      </div>
    );
  }

  if (!session || !profile) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="text-4xl mb-4">👤</div>
        <h1 className="font-display text-2xl font-bold mb-2">Sign In Required</h1>
        <p className="text-muted text-sm mb-6">
          Please sign in to view your profile.
        </p>
        <Link
          href="/auth/signin"
          className="inline-flex px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-full"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const initials = profile.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Profile Header */}
      <div className="bg-card-bg rounded-2xl border border-border overflow-hidden">
        {/* Banner */}
        <div className="h-32 bg-gradient-to-r from-primary/30 via-secondary/20 to-primary/10" />

        {/* Avatar + Info */}
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col sm:flex-row items-start sm:items-end gap-4 mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-3xl font-bold text-white border-4 border-card-bg">
              {initials}
            </div>
            <div className="flex-1">
              {editing ? (
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="text-2xl font-display font-bold bg-transparent border-b-2 border-primary focus:outline-none pb-1 w-full"
                />
              ) : (
                <h1 className="font-display text-2xl font-bold">{profile.displayName}</h1>
              )}
              <p className="text-sm text-muted mt-1">ID: {profile.id}</p>
            </div>
            <button
              onClick={() => (editing ? handleSave() : setEditing(true))}
              className="px-5 py-2 text-sm font-medium rounded-full transition-all border border-border hover:border-primary hover:text-primary"
            >
              {editing ? "💾 Save" : "✏️ Edit Profile"}
            </button>
          </div>

          {/* Bio */}
          {editing ? (
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us a bit about yourself..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none mb-4"
            />
          ) : (
            profile.bio && (
              <p className="text-foreground/70 text-sm leading-relaxed mb-4">{profile.bio}</p>
            )
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Posts", value: profile.postsCount, icon: "📝" },
              { label: "Support Given", value: profile.supportGiven, icon: "❤️" },
              { label: "Support Received", value: profile.supportReceived, icon: "🤝" },
              {
                label: "Member Since",
                value: new Date(profile.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                }),
                icon: "📅",
              },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-background rounded-xl p-4 text-center border border-border/50"
              >
                <div className="text-lg mb-1">{stat.icon}</div>
                <p className="font-display font-bold text-lg">{stat.value}</p>
                <p className="text-xs text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid sm:grid-cols-2 gap-3 mt-6">
        <Link
          href="/community"
          className="flex items-center gap-3 bg-card-bg rounded-xl border border-border p-4 hover:shadow-md transition-all"
        >
          <span className="text-2xl">💬</span>
          <div>
            <p className="font-medium text-sm">My Posts</p>
            <p className="text-xs text-muted">View your community posts</p>
          </div>
        </Link>
        <Link
          href="/messages"
          className="flex items-center gap-3 bg-card-bg rounded-xl border border-border p-4 hover:shadow-md transition-all"
        >
          <span className="text-2xl">✉️</span>
          <div>
            <p className="font-medium text-sm">Messages</p>
            <p className="text-xs text-muted">Direct conversations</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
