"use client";

import Link from "next/link";
import { getMoodTag } from "@/lib/constants";
import { useState } from "react";

interface PostCardProps {
  id: number;
  title: string;
  content: string;
  moodTag: string;
  supportCount: number;
  commentCount: number;
  userName: string;
  createdAt: string;
  onReact?: (postId: number, type: string) => void;
}

export default function PostCard({
  id,
  title,
  content,
  moodTag,
  supportCount,
  commentCount,
  userName,
  createdAt,
  onReact,
}: PostCardProps) {
  const mood = getMoodTag(moodTag);
  const [reactions, setReactions] = useState({
    heart: false,
    support: false,
    hope: false,
  });
  const [localSupport, setLocalSupport] = useState(supportCount);

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const timeAgo = getTimeAgo(createdAt);

  const handleReact = (type: "heart" | "support" | "hope") => {
    if (!reactions[type]) {
      setLocalSupport((prev) => prev + 1);
    } else {
      setLocalSupport((prev) => prev - 1);
    }
    setReactions((prev) => ({ ...prev, [type]: !prev[type] }));
    onReact?.(id, type);
  };

  return (
    <article className="bg-card-bg rounded-2xl border border-border p-5 sm:p-6 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-sm font-semibold text-primary">
            {initials}
          </div>
          <div>
            <p className="font-medium text-sm">{userName}</p>
            <p className="text-xs text-muted">{timeAgo}</p>
          </div>
        </div>
        {mood && (
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${mood.color}`}>
            #{mood.value}
          </span>
        )}
      </div>

      {/* Content */}
      <Link href={`/community/${id}`} className="block group">
        <h3 className="font-display font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
          {title}
        </h3>
        <p className="text-foreground/70 text-sm leading-relaxed line-clamp-3">
          {content}
        </p>
      </Link>

      {/* Reactions */}
      <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-border/50">
        <button
          onClick={() => handleReact("heart")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            reactions.heart
              ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
              : "hover:bg-red-50 text-foreground/60 dark:hover:bg-red-900/20"
          }`}
        >
          ❤️ You are not alone
        </button>
        <button
          onClick={() => handleReact("support")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            reactions.support
              ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
              : "hover:bg-amber-50 text-foreground/60 dark:hover:bg-amber-900/20"
          }`}
        >
          🤝 Sending support
        </button>
        <button
          onClick={() => handleReact("hope")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            reactions.hope
              ? "bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400"
              : "hover:bg-sky-50 text-foreground/60 dark:hover:bg-sky-900/20"
          }`}
        >
          🌅 Things will get better
        </button>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-4 mt-3 text-xs text-muted">
        <span>❤️ {localSupport}</span>
        <Link href={`/community/${id}`} className="hover:text-primary transition-colors">
          💬 {commentCount} Comments
        </Link>
      </div>
    </article>
  );
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}
