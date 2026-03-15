"use server";

import { db } from "@/db";
import { posts, reactions, users } from "@/db/schema";
import { eq, desc, sql, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { filterProfanity } from "@/lib/profanity-filter";
import { detectCrisisContent } from "@/lib/crisis-detection";

export async function createPost(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const moodTag = formData.get("moodTag") as string;

  if (!title || !content || !moodTag) {
    return { error: "All fields are required" };
  }

  const filteredTitle = filterProfanity(title);
  const filteredContent = filterProfanity(content);
  const isCrisis = detectCrisisContent(content) || detectCrisisContent(title);
  const isKindness = ["hopeful", "victory", "grateful", "healing"].includes(moodTag);

  const result = await db
    .insert(posts)
    .values({
      userId: session.user.id,
      title: filteredTitle,
      content: filteredContent,
      moodTag,
      isKindness,
    })
    .returning();

  return { success: true, postId: result[0].id, isCrisis };
}

export async function getPosts(limit = 20, offset = 0, moodFilter?: string) {
  const conditions = moodFilter ? eq(posts.moodTag, moodFilter) : undefined;

  const result = await db
    .select({
      id: posts.id,
      title: posts.title,
      content: posts.content,
      moodTag: posts.moodTag,
      supportCount: posts.supportCount,
      commentCount: posts.commentCount,
      createdAt: posts.createdAt,
      userName: users.displayName,
      userId: posts.userId,
    })
    .from(posts)
    .leftJoin(users, eq(posts.userId, users.id))
    .where(conditions)
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);

  return result;
}

export async function getKindnessPosts(limit = 20) {
  const result = await db
    .select({
      id: posts.id,
      title: posts.title,
      content: posts.content,
      moodTag: posts.moodTag,
      supportCount: posts.supportCount,
      commentCount: posts.commentCount,
      createdAt: posts.createdAt,
      userName: users.displayName,
      userId: posts.userId,
    })
    .from(posts)
    .leftJoin(users, eq(posts.userId, users.id))
    .where(eq(posts.isKindness, true))
    .orderBy(desc(posts.createdAt))
    .limit(limit);

  return result;
}

export async function getPost(id: number) {
  const result = await db
    .select({
      id: posts.id,
      title: posts.title,
      content: posts.content,
      moodTag: posts.moodTag,
      supportCount: posts.supportCount,
      commentCount: posts.commentCount,
      createdAt: posts.createdAt,
      userName: users.displayName,
      userId: posts.userId,
    })
    .from(posts)
    .leftJoin(users, eq(posts.userId, users.id))
    .where(eq(posts.id, id))
    .limit(1);

  return result[0] || null;
}

export async function addReaction(postId: number, type: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  // Check if user already reacted with this type
  const existing = await db
    .select()
    .from(reactions)
    .where(
      and(
        eq(reactions.postId, postId),
        eq(reactions.userId, session.user.id),
        eq(reactions.type, type)
      )
    );

  if (existing.length > 0) {
    // Remove reaction
    await db
      .delete(reactions)
      .where(
        and(
          eq(reactions.postId, postId),
          eq(reactions.userId, session.user.id),
          eq(reactions.type, type)
        )
      );
    await db
      .update(posts)
      .set({ supportCount: sql`${posts.supportCount} - 1` })
      .where(eq(posts.id, postId));
    return { toggled: "off" };
  }

  await db.insert(reactions).values({
    postId,
    userId: session.user.id,
    type,
  });

  await db
    .update(posts)
    .set({ supportCount: sql`${posts.supportCount} + 1` })
    .where(eq(posts.id, postId));

  return { toggled: "on" };
}

export async function deletePost(postId: number) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  const post = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  if (post.length === 0) return { error: "Post not found" };

  // Only author or admin can delete
  const user = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
  if (post[0].userId !== session.user.id && !user[0]?.isAdmin) {
    return { error: "Not authorized" };
  }

  await db.delete(posts).where(eq(posts.id, postId));
  return { success: true };
}
