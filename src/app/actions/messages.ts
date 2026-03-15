"use server";

import { db } from "@/db";
import { directMessages, messageRequests, users } from "@/db/schema";
import { eq, and, or, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { filterProfanity } from "@/lib/profanity-filter";
import { detectCrisisContent } from "@/lib/crisis-detection";

export async function sendMessage(receiverId: string, message: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  if (!message.trim()) return { error: "Message cannot be empty" };

  const filteredMessage = filterProfanity(message);
  const isCrisis = detectCrisisContent(message);

  await db.insert(directMessages).values({
    senderId: session.user.id,
    receiverId,
    message: filteredMessage,
  });

  return { success: true, isCrisis };
}

export async function getConversations() {
  const session = await auth();
  if (!session?.user?.id) return [];

  // Get latest message per conversation partner
  const sent = await db
    .select({
      id: directMessages.id,
      partnerId: directMessages.receiverId,
      message: directMessages.message,
      createdAt: directMessages.createdAt,
      isRead: directMessages.isRead,
    })
    .from(directMessages)
    .where(eq(directMessages.senderId, session.user.id))
    .orderBy(desc(directMessages.createdAt));

  const received = await db
    .select({
      id: directMessages.id,
      partnerId: directMessages.senderId,
      message: directMessages.message,
      createdAt: directMessages.createdAt,
      isRead: directMessages.isRead,
    })
    .from(directMessages)
    .where(eq(directMessages.receiverId, session.user.id))
    .orderBy(desc(directMessages.createdAt));

  // Merge and deduplicate by partner id
  const all = [...sent, ...received].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const seen = new Set<string>();
  const conversations = [];
  for (const msg of all) {
    if (!seen.has(msg.partnerId)) {
      seen.add(msg.partnerId);
      // Get partner name
      const partner = await db
        .select({ displayName: users.displayName })
        .from(users)
        .where(eq(users.id, msg.partnerId))
        .limit(1);
      conversations.push({
        ...msg,
        partnerName: partner[0]?.displayName || "Unknown",
      });
    }
  }

  return conversations;
}

export async function getMessages(partnerId: string) {
  const session = await auth();
  if (!session?.user?.id) return [];

  const result = await db
    .select({
      id: directMessages.id,
      senderId: directMessages.senderId,
      receiverId: directMessages.receiverId,
      message: directMessages.message,
      isRead: directMessages.isRead,
      createdAt: directMessages.createdAt,
    })
    .from(directMessages)
    .where(
      or(
        and(
          eq(directMessages.senderId, session.user.id),
          eq(directMessages.receiverId, partnerId)
        ),
        and(
          eq(directMessages.senderId, partnerId),
          eq(directMessages.receiverId, session.user.id)
        )
      )
    )
    .orderBy(directMessages.createdAt);

  // Mark received messages as read
  await db
    .update(directMessages)
    .set({ isRead: true })
    .where(
      and(
        eq(directMessages.senderId, partnerId),
        eq(directMessages.receiverId, session.user.id),
        eq(directMessages.isRead, false)
      )
    );

  return result;
}

export async function sendMessageRequest(receiverId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  // Check if request already exists
  const existing = await db
    .select()
    .from(messageRequests)
    .where(
      and(
        eq(messageRequests.senderId, session.user.id),
        eq(messageRequests.receiverId, receiverId)
      )
    );

  if (existing.length > 0) return { error: "Request already sent" };

  await db.insert(messageRequests).values({
    senderId: session.user.id,
    receiverId,
    status: "pending",
  });

  return { success: true };
}

export async function respondToRequest(requestId: number, accept: boolean) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Not authenticated" };

  await db
    .update(messageRequests)
    .set({ status: accept ? "accepted" : "rejected" })
    .where(
      and(
        eq(messageRequests.id, requestId),
        eq(messageRequests.receiverId, session.user.id)
      )
    );

  return { success: true };
}

export async function getMessageRequests() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const result = await db
    .select({
      id: messageRequests.id,
      senderId: messageRequests.senderId,
      status: messageRequests.status,
      createdAt: messageRequests.createdAt,
      senderName: users.displayName,
    })
    .from(messageRequests)
    .leftJoin(users, eq(messageRequests.senderId, users.id))
    .where(
      and(
        eq(messageRequests.receiverId, session.user.id),
        eq(messageRequests.status, "pending")
      )
    )
    .orderBy(desc(messageRequests.createdAt));

  return result;
}
