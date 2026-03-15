import { getPost } from "@/app/actions/posts";
import { getComments } from "@/app/actions/comments";
import { getMoodTag } from "@/lib/constants";
import { notFound } from "next/navigation";
import Link from "next/link";
import CommentSection from "./CommentSection";

interface PostPageProps {
  params: Promise<{ id: string }>;
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params;
  const postId = parseInt(id);
  if (isNaN(postId)) notFound();

  const post = await getPost(postId);
  if (!post) notFound();

  const comments = await getComments(postId);
  const mood = getMoodTag(post.moodTag);

  const initials = (post.userName || "A")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <Link
        href="/community"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary transition-colors mb-6"
      >
        ← Back to Community
      </Link>

      {/* Post */}
      <article className="bg-card-bg rounded-2xl border border-border p-6 sm:p-8 mb-6">
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-sm font-semibold text-primary">
              {initials}
            </div>
            <div>
              <p className="font-medium">{post.userName || "Anonymous"}</p>
              <p className="text-xs text-muted">
                {post.createdAt?.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
          {mood && (
            <span className={`px-4 py-1.5 rounded-full text-xs font-medium ${mood.color}`}>
              {mood.emoji} #{mood.value}
            </span>
          )}
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold mb-4">{post.title}</h1>
        <p className="text-foreground/70 leading-relaxed whitespace-pre-wrap">{post.content}</p>

        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-border/50">
          <span className="text-sm text-muted">❤️ {post.supportCount || 0} support</span>
          <span className="text-sm text-muted">· 💬 {post.commentCount || 0} comments</span>
        </div>
      </article>

      {/* Comments */}
      <CommentSection postId={postId} initialComments={comments} />
    </div>
  );
}
