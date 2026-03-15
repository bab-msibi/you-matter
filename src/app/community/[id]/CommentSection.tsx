"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { createComment } from "@/app/actions/comments";
import Link from "next/link";

type CommentData = {
  id: number;
  content: string;
  parentId: number | null;
  createdAt: Date | null;
  userName: string | null;
  userId: string;
};

export default function CommentSection({
  postId,
  initialComments,
}: {
  postId: number;
  initialComments: CommentData[];
}) {
  const { data: session } = useSession();
  const [comments, setComments] = useState(initialComments);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !newComment.trim()) return;

    setLoading(true);
    const result = await createComment(postId, newComment);
    if (result.success) {
      // Optimistic UI
      setComments([
        {
          id: Date.now(),
          content: newComment,
          parentId: null,
          createdAt: new Date(),
          userName: session.user?.name || "You",
          userId: session.user?.id || "",
        },
        ...comments,
      ]);
      setNewComment("");
    }
    setLoading(false);
  };

  return (
    <div className="bg-card-bg rounded-2xl border border-border p-6 sm:p-8">
      <h2 className="font-display text-lg font-bold mb-6">
        💬 Comments ({comments.length})
      </h2>

      {/* Comment Form */}
      {session ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Leave a supportive comment..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none mb-3"
          />
          <button
            type="submit"
            disabled={loading || !newComment.trim()}
            className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white text-sm font-medium rounded-full hover:shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? "Posting..." : "Post Comment"}
          </button>
        </form>
      ) : (
        <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/10 text-center">
          <p className="text-sm text-muted mb-2">Sign in to leave a comment</p>
          <Link
            href="/auth/signin"
            className="inline-flex px-5 py-2 bg-primary text-white text-sm font-medium rounded-full hover:bg-primary-dark transition-colors"
          >
            Sign In
          </Link>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length > 0 ? (
          comments.map((comment) => {
            const initials = (comment.userName || "A")
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);

            return (
              <div key={comment.id} className="flex gap-3 p-4 rounded-xl bg-background/50 border border-border/50">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/15 to-secondary/15 flex items-center justify-center text-xs font-semibold text-primary flex-shrink-0">
                  {initials}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">{comment.userName || "Anonymous"}</span>
                    <span className="text-xs text-muted">
                      {comment.createdAt
                        ? new Date(comment.createdAt).toLocaleDateString()
                        : "Just now"}
                    </span>
                  </div>
                  <p className="text-sm text-foreground/70 leading-relaxed">{comment.content}</p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-8">
            <p className="text-muted text-sm">
              No comments yet. Be the first to show support! 💙
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
