"use server";

import { db } from "@/db";
import { reports, users, posts, moderationLogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function reportContent(
  targetId: string,
  targetType: "post" | "comment" | "user" | "message",
  reason: string
) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  await db.insert(reports).values({
    reporterId: session.user.id,
    targetId,
    targetType,
    reason,
  });

  return { success: true };
}

export async function getReports() {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  // Check admin
  const user = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
  if (!user[0]?.isAdmin) return { error: "Not authorized" };

  const result = await db
    .select({
      id: reports.id,
      reporterId: reports.reporterId,
      targetId: reports.targetId,
      targetType: reports.targetType,
      reason: reports.reason,
      status: reports.status,
      createdAt: reports.createdAt,
    })
    .from(reports)
    .orderBy(desc(reports.createdAt));

  return { data: result };
}

export async function resolveReport(reportId: number, action: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  const user = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
  if (!user[0]?.isAdmin) return { error: "Not authorized" };

  await db
    .update(reports)
    .set({ status: action })
    .where(eq(reports.id, reportId));

  await db.insert(moderationLogs).values({
    adminId: session.user.id,
    action: `report_${action}`,
    targetId: String(reportId),
    targetType: "report",
    reason: `Report ${action}`,
  });

  return { success: true };
}

export async function banUser(userId: string, reason: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  const admin = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
  if (!admin[0]?.isAdmin) return { error: "Not authorized" };

  await db
    .update(users)
    .set({ isBanned: true })
    .where(eq(users.id, userId));

  await db.insert(moderationLogs).values({
    adminId: session.user.id,
    action: "ban_user",
    targetId: userId,
    targetType: "user",
    reason,
  });

  return { success: true };
}

export async function removePost(postId: number, reason: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  const admin = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
  if (!admin[0]?.isAdmin) return { error: "Not authorized" };

  await db.insert(moderationLogs).values({
    adminId: session.user.id,
    action: "remove_post",
    targetId: String(postId),
    targetType: "post",
    reason,
  });

  await db.delete(posts).where(eq(posts.id, postId));

  return { success: true };
}

export async function getAdminStats() {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  const admin = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1);
  if (!admin[0]?.isAdmin) return { error: "Not authorized" };

  const totalUsers = await db.select().from(users);
  const totalPosts = await db.select().from(posts);
  const pendingReports = await db
    .select()
    .from(reports)
    .where(eq(reports.status, "pending"));
  const recentLogs = await db
    .select()
    .from(moderationLogs)
    .orderBy(desc(moderationLogs.createdAt))
    .limit(10);

  return {
    data: {
      totalUsers: totalUsers.length,
      totalPosts: totalPosts.length,
      pendingReports: pendingReports.length,
      recentLogs,
    },
  };
}
