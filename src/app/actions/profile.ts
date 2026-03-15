"use server";

import { db } from "@/db";
import { users, posts, reactions } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function getProfile(userId?: string) {
  const session = await auth();
  const targetId = userId || session?.user?.id;
  if (!targetId) return null;

  const user = await db.select().from(users).where(eq(users.id, targetId)).limit(1);
  if (user.length === 0) return null;

  const postCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(posts)
    .where(eq(posts.userId, targetId));

  const supportGiven = await db
    .select({ count: sql<number>`count(*)` })
    .from(reactions)
    .where(eq(reactions.userId, targetId));

  // Support received = sum of support counts on their posts
  const supportReceived = await db
    .select({ total: sql<number>`coalesce(sum(${posts.supportCount}), 0)` })
    .from(posts)
    .where(eq(posts.userId, targetId));

  return {
    id: user[0].id,
    displayName: user[0].displayName,
    bio: user[0].bio,
    email: user[0].email,
    isAnonymous: user[0].isAnonymous,
    isAdmin: user[0].isAdmin,
    createdAt: user[0].createdAt,
    postsCount: Number(postCount[0]?.count || 0),
    supportGiven: Number(supportGiven[0]?.count || 0),
    supportReceived: Number(supportReceived[0]?.total || 0),
  };
}

export async function updateProfile(displayName: string, bio: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  await db
    .update(users)
    .set({ displayName, bio })
    .where(eq(users.id, session.user.id));

  return { success: true };
}

export async function deleteAccount() {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  await db.delete(users).where(eq(users.id, session.user.id));
  return { success: true };
}
