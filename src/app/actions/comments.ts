"use server";

import { db } from "@/db";
import { comments, posts, users } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { filterProfanity } from "@/lib/profanity-filter";

export async function createComment(postId: number, content: string, parentId?: number) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  if (!content.trim()) return { error: "Comment cannot be empty" };

  const filteredContent = filterProfanity(content);

  await db.insert(comments).values({
    postId,
    userId: session.user.id,
    content: filteredContent,
    parentId: parentId || null,
  });

  // Increment comment count
  await db
    .update(posts)
    .set({ commentCount: sql`${posts.commentCount} + 1` })
    .where(eq(posts.id, postId));

  return { success: true };
}

export async function getComments(postId: number) {
  const result = await db
    .select({
      id: comments.id,
      content: comments.content,
      parentId: comments.parentId,
      createdAt: comments.createdAt,
      userName: users.displayName,
      userId: comments.userId,
    })
    .from(comments)
    .leftJoin(users, eq(comments.userId, users.id))
    .where(eq(comments.postId, postId))
    .orderBy(desc(comments.createdAt));

  return result;
}

export async function deleteComment(commentId: number) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  const comment = await db.select().from(comments).where(eq(comments.id, commentId)).limit(1);
  if (comment.length === 0) return { error: "Comment not found" };

  if (comment[0].userId !== session.user.id) {
    const user = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
    if (!user[0]?.isAdmin) return { error: "Not authorized" };
  }

  // Decrement comment count
  await db
    .update(posts)
    .set({ commentCount: sql`${posts.commentCount} - 1` })
    .where(eq(posts.id, comment[0].postId));

  await db.delete(comments).where(eq(comments.id, commentId));
  return { success: true };
}
