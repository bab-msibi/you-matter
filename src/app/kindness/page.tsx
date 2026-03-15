import { getKindnessPosts } from "@/app/actions/posts";
import PostCard from "@/components/PostCard";
import Link from "next/link";

export default async function KindnessPage() {
  const posts = await getKindnessPosts(20);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-green-50 dark:bg-green-900/20 rounded-full px-4 py-1.5 text-xs font-semibold text-green-600 dark:text-green-400 mb-4">
          🌟 KINDNESS FEED
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mb-3">
          Stories of <span className="text-success">Hope</span>
        </h1>
        <p className="text-muted text-sm max-w-lg mx-auto">
          Celebrate victories, big and small. Read positive stories from our community
          and be inspired by the resilience of others.
        </p>
      </div>

      {/* Posts */}
      {posts.length > 0 ? (
        <div className="space-y-5">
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
          <div className="text-4xl mb-4">🌱</div>
          <h3 className="font-display text-xl font-semibold mb-2">
            No kindness posts yet
          </h3>
          <p className="text-muted text-sm mb-6">
            Share a victory, no matter how small! Your story could inspire someone.
          </p>
          <Link
            href="/community/create"
            className="inline-flex px-6 py-3 bg-gradient-to-r from-success to-green-600 text-white font-medium rounded-full hover:shadow-lg transition-all"
          >
            🌟 Share Your Victory
          </Link>
        </div>
      )}
    </div>
  );
}
