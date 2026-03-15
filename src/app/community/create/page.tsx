"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import MoodSelector from "@/components/MoodSelector";
import CrisisModal from "@/components/CrisisModal";
import { createPost } from "@/app/actions/posts";

export default function CreatePostPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [moodTag, setMoodTag] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCrisis, setShowCrisis] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) {
      router.push("/auth/signin");
      return;
    }

    if (!title || !content || !moodTag) {
      setError("Please fill in all fields and select a mood.");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    formData.append("moodTag", moodTag);

    const result = await createPost(formData);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.isCrisis) {
      setShowCrisis(true);
    }

    router.push("/community");
    router.refresh();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="grid lg:grid-cols-[240px_1fr] gap-6">
        {/* Sidebar */}
        <aside className="hidden lg:block space-y-4">
          <nav className="bg-card-bg rounded-2xl border border-border p-4 space-y-1">
            {[
              { href: "/", icon: "🏠", label: "Home" },
              { href: "/community/create", icon: "➕", label: "Create Post", active: true },
              { href: "/community", icon: "💬", label: "Community" },
              { href: "/kindness", icon: "🌟", label: "Resources" },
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
        </aside>

        {/* Main Form */}
        <div className="max-w-2xl">
          {/* Crisis Banner */}
          <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl border border-primary/10 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-start gap-3">
              <span className="text-xl">ℹ️</span>
              <div>
                <p className="font-semibold text-sm">Need immediate help?</p>
                <p className="text-xs text-muted mt-0.5">
                  If you are in crisis, please reach out to professional support services right away.
                  You are not alone.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCrisis(true)}
              className="px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors whitespace-nowrap"
            >
              Crisis Support
            </button>
          </div>

          {/* Form Card */}
          <div className="bg-card-bg rounded-2xl border border-border p-6 sm:p-8">
            <h1 className="font-display text-2xl font-bold mb-6 flex items-center gap-2">
              ✍️ Create a Post
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold mb-2">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give your thought a name..."
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  maxLength={200}
                />
              </div>

              <MoodSelector selected={moodTag} onSelect={setMoodTag} />

              <div>
                <label className="block text-sm font-semibold mb-2">Message</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="This is a safe space. Share what's on your mind..."
                  rows={6}
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-primary to-primary-dark text-white font-semibold rounded-xl hover:shadow-xl hover:shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base"
              >
                {loading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>➤ Post Message</>
                )}
              </button>

              <p className="text-center text-xs text-muted">
                Your post will be shared with the community. Please be kind and supportive.
              </p>
            </form>
          </div>

          {/* Daily Affirmation */}
          <div className="mt-6 bg-primary/5 rounded-2xl border border-primary/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
              DAILY AFFIRMATION
            </p>
            <p className="text-sm italic text-foreground/70">
              &ldquo;One step at a time is enough for me.&rdquo;
            </p>
          </div>
        </div>
      </div>

      <CrisisModal isOpen={showCrisis} onClose={() => setShowCrisis(false)} />
    </div>
  );
}
