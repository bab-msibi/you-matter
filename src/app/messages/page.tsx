"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  getConversations,
  getMessages,
  sendMessage,
  getMessageRequests,
  respondToRequest,
} from "@/app/actions/messages";

type Conversation = {
  id: number;
  partnerId: string;
  message: string;
  createdAt: Date;
  isRead: boolean | null;
  partnerName: string;
};

type Message = {
  id: number;
  senderId: string;
  receiverId: string;
  message: string;
  isRead: boolean | null;
  createdAt: Date;
};

type MessageRequest = {
  id: number;
  senderId: string;
  status: string;
  createdAt: Date;
  senderName: string | null;
};

export default function MessagesPage() {
  const { data: session } = useSession();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<string | null>(null);
  const [selectedPartnerName, setSelectedPartnerName] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [requests, setRequests] = useState<MessageRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (session) {
      loadConversations();
      loadRequests();
    } else {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Poll for new messages
  useEffect(() => {
    if (!selectedPartner) return;
    const interval = setInterval(() => {
      loadMessages(selectedPartner);
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedPartner]);

  const loadConversations = async () => {
    const data = await getConversations();
    setConversations(data);
    setLoading(false);
  };

  const loadRequests = async () => {
    const data = await getMessageRequests();
    setRequests(data);
  };

  const loadMessages = async (partnerId: string) => {
    const data = await getMessages(partnerId);
    setMessages(data);
  };

  const selectConversation = (conv: Conversation) => {
    setSelectedPartner(conv.partnerId);
    setSelectedPartnerName(conv.partnerName);
    loadMessages(conv.partnerId);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner || !newMessage.trim()) return;
    await sendMessage(selectedPartner, newMessage);
    setNewMessage("");
    loadMessages(selectedPartner);
  };

  const handleRequest = async (reqId: number, accept: boolean) => {
    await respondToRequest(reqId, accept);
    loadRequests();
    if (accept) loadConversations();
  };

  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="text-4xl mb-4">✉️</div>
        <h1 className="font-display text-2xl font-bold mb-2">Sign In Required</h1>
        <p className="text-muted text-sm mb-6">
          Please sign in to access your messages.
        </p>
        <Link
          href="/auth/signin"
          className="inline-flex px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-full"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Help Banner */}
      <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl border border-primary/10 p-4 flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-sm text-muted">
          <span>❄️</span>
          <span>Feeling overwhelmed? Help is available 24/7.</span>
        </div>
        <a href="tel:0800212223" className="text-primary text-sm font-semibold hover:underline">
          Talk to a Counselor
        </a>
      </div>

      <div className="grid md:grid-cols-[300px_1fr] gap-0 bg-card-bg rounded-2xl border border-border overflow-hidden min-h-[600px]">
        {/* Conversations List */}
        <div className="border-r border-border">
          <div className="p-4 border-b border-border">
            <h2 className="font-display font-bold text-lg">Messages</h2>
            <input
              type="text"
              placeholder="Search conversations"
              className="w-full mt-3 px-3 py-2 rounded-lg bg-background border border-border text-sm placeholder:text-muted/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
            />
          </div>

          {/* Message Requests */}
          {requests.length > 0 && (
            <div className="p-3 border-b border-border">
              <p className="text-xs font-semibold text-primary mb-2">
                Message Requests ({requests.length})
              </p>
              {requests.map((req) => (
                <div key={req.id} className="flex items-center justify-between p-2 rounded-lg bg-primary/5 mb-1">
                  <span className="text-sm font-medium">{req.senderName}</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleRequest(req.id, true)}
                      className="px-3 py-1 text-xs bg-primary text-white rounded-full"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleRequest(req.id, false)}
                      className="px-3 py-1 text-xs bg-border rounded-full"
                    >
                      Ignore
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Conversation List */}
          <div className="overflow-y-auto max-h-[500px]">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-border" />
                    <div>
                      <div className="w-24 h-4 bg-border rounded mb-1" />
                      <div className="w-32 h-3 bg-border rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : conversations.length > 0 ? (
              conversations.map((conv) => (
                <button
                  key={conv.partnerId}
                  onClick={() => selectConversation(conv)}
                  className={`w-full flex items-center gap-3 p-4 hover:bg-primary/5 transition-colors text-left ${
                    selectedPartner === conv.partnerId ? "bg-primary/10" : ""
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-sm font-semibold text-primary">
                    {conv.partnerName[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm truncate">{conv.partnerName}</p>
                      <span className="text-xs text-muted">
                        {new Date(conv.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-muted truncate">{conv.message}</p>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-6 text-center">
                <p className="text-sm text-muted">No conversations yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Chat View */}
        <div className="flex flex-col">
          {selectedPartner ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-sm font-semibold text-primary">
                    {selectedPartnerName[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{selectedPartnerName}</p>
                    <p className="text-xs text-success">● Online</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => {
                  const isMe = msg.senderId === session.user?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm ${
                          isMe
                            ? "bg-primary text-white rounded-br-md"
                            : "bg-background border border-border rounded-bl-md"
                        }`}
                      >
                        <p>{msg.message}</p>
                        <p
                          className={`text-[10px] mt-1 ${
                            isMe ? "text-white/60" : "text-muted"
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {isMe && msg.isRead && " ✓"}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-border">
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-dark transition-colors disabled:opacity-50"
                  >
                    ➤
                  </button>
                </form>
                <p className="text-center text-[10px] text-muted mt-2">
                  Safety reminder: Keep your personal information private.
                </p>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center">
                <div className="text-5xl mb-4">💬</div>
                <h3 className="font-display text-xl font-semibold mb-2">
                  Select a conversation
                </h3>
                <p className="text-muted text-sm">
                  Choose a conversation from the left to start messaging.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
