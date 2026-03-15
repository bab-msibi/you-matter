"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import PostCard from "@/components/PostCard";
import { getPosts } from "@/app/actions/posts";
import { MOOD_TAGS } from "@/lib/constants";

type PostData = {
  id: number;
  title: string;
  content: string;
  moodTag: string;
  supportCount: number | null;
  commentCount: number | null;
  createdAt: Date | null;
  userName: string | null;
  userId: string;
};

export default function CommunityPage() {
  const [posts, setPosts] = useState<PostData[]>([]);
  const [moodFilter, setMoodFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPosts();
  }, [moodFilter]);

  const loadPosts = async () => {
    setLoading(true);
    const data = await getPosts(20, 0, moodFilter || undefined);
    setPosts(data);
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="grid lg:grid-cols-[240px_1fr_280px] gap-6">
        {/* Left Sidebar */}
        <aside className="hidden lg:block space-y-4">
          <nav className="bg-card-bg rounded-2xl border border-border p-4 space-y-1">
            {[
              { href: "/", icon: "🏠", label: "Home" },
              { href: "/community", icon: "💬", label: "Community Feed", active: true },
              { href: "/kindness", icon: "🌟", label: "Kindness Feed" },
              { href: "/profile", icon: "👤", label: "Profile" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  item.active
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/60 hover:bg-primary/5 hover:text-foreground"
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Mood Tracker Widget */}
          <div className="bg-card-bg rounded-2xl border border-border p-5">
            <h3 className="font-semibold text-sm mb-3">My Mood Tracker</h3>
            <p className="text-xs text-muted mb-3">How are you feeling today?</p>
            <div className="flex gap-2">
              {["😊", "🙂", "😐", "😢", "😤"].map((emoji, i) => (
                <button
                  key={i}
                  className="text-2xl hover:scale-125 transition-transform"
                  title={["Great", "Good", "Okay", "Sad", "Frustrated"][i]}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="space-y-5">
          {/* Crisis Banner */}
          <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl border border-primary/10 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">ℹ️</span>
              <div>
                <p className="font-semibold text-sm">Need immediate help?</p>
                <p className="text-xs text-muted mt-0.5">
                  We&apos;re here for you 24/7. Connect with a crisis counselor.
                </p>
              </div>
            </div>
            <a
              href="tel:0800212223"
              className="px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors whitespace-nowrap"
            >
              Get Support
            </a>
          </div>

          {/* Share Prompt */}
          <Link
            href="/community/create"
            className="flex items-center gap-3 bg-card-bg rounded-2xl border border-border p-4 hover:shadow-md transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-sm">
              🧡
            </div>
            <span className="text-foreground/40 text-sm group-hover:text-foreground/60 transition-colors">
              Share how you&apos;re feeling...
            </span>
          </Link>

          {/* Mood Filter */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setMoodFilter("")}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                !moodFilter
                  ? "bg-primary text-white"
                  : "bg-card-bg border border-border text-foreground/60 hover:border-primary/30"
              }`}
            >
              All Posts
            </button>
            {MOOD_TAGS.map((mood) => (
              <button
                key={mood.value}
                onClick={() => setMoodFilter(mood.value)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  moodFilter === mood.value
                    ? `${mood.color}`
                    : "bg-card-bg border border-border text-foreground/60 hover:border-primary/30"
                }`}
              >
                {mood.emoji} {mood.label}
              </button>
            ))}
          </div>

          {/* Posts */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-card-bg rounded-2xl border border-border p-6 animate-pulse">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-border" />
                    <div>
                      <div className="w-24 h-4 bg-border rounded" />
                      <div className="w-16 h-3 bg-border rounded mt-1" />
                    </div>
                  </div>
                  <div className="w-3/4 h-5 bg-border rounded mb-2" />
                  <div className="w-full h-4 bg-border rounded" />
                  <div className="w-2/3 h-4 bg-border rounded mt-1" />
                </div>
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  id={post.id}
                  title={post.title}
                  content={post.content}
                  moodTag={post.moodTag}
                  supportCount={post.supportCount || 0}
                  commentCount={post.commentCount || 0}
                  userName={post.userName || "Anonymous"}
                  createdAt={post.createdAt?.toISOString() || new Date().toISOString()}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-card-bg rounded-2xl border border-border">
              <div className="text-4xl mb-4">🌿</div>
              <h3 className="font-display text-xl font-semibold mb-2">No posts yet</h3>
              <p className="text-muted text-sm mb-6">Be the first to share your story.</p>
              <Link
                href="/community/create"
                className="inline-flex px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-full hover:shadow-lg transition-all"
              >
                ✍️ Write a Post
              </Link>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="hidden lg:block space-y-4">
          {/* Trending Support */}
          <div className="bg-card-bg rounded-2xl border border-border p-5">
            <h3 className="font-semibold text-sm mb-4">Trending Support</h3>
            <div className="space-y-3">
              {[
                { tag: "#selfcare", count: "8.2k people talking about this" },
                { tag: "#meditation", count: "5.4k people sharing stories" },
                { tag: "#boundaries", count: "3.1k active discussions" },
              ].map((item, i) => (
                <div key={i}>
                  <p className="text-primary text-sm font-medium">{item.tag}</p>
                  <p className="text-xs text-muted">{item.count}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Safe Space */}
          <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl border border-primary/10 p-5">
            <h3 className="font-semibold text-sm mb-2">Safe Space</h3>
            <p className="text-xs text-foreground/60 leading-relaxed mb-3">
              Our community is moderated to ensure everyone feels safe and supported.
            </p>
            <Link href="#" className="text-xs text-primary font-medium hover:underline">
              Community Guidelines
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
