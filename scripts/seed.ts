import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const sql = neon(process.env.DATABASE_URL_UNPOOLED!);

async function seed() {
  console.log("🌱 Seeding database...");

  // Create demo users
  const passwordHash = await bcrypt.hash("admin123", 10);
  const users = [
    { id: "UM-100001", display_name: "QuietSunrise", email: "admin@youmatter.com", is_admin: true, password_hash: passwordHash },
    { id: "UM-200002", display_name: "Sarah Jenkins", is_anonymous: true },
    { id: "UM-300003", display_name: "Marcus K.", is_anonymous: true },
    { id: "UM-400004", display_name: "Elena Lopez", is_anonymous: true },
    { id: "UM-500005", display_name: "HopefulHeart", is_anonymous: true },
    { id: "UM-600006", display_name: "BraveSoul", is_anonymous: true },
  ];

  for (const u of users) {
    await sql`INSERT INTO users (id, display_name, email, password_hash, is_anonymous, is_admin, is_banned) 
              VALUES (${u.id}, ${u.display_name}, ${u.email || null}, ${u.password_hash || null}, ${u.is_anonymous || false}, ${u.is_admin || false}, false) 
              ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash`;
  }
  console.log("✅ Users seeded");

  // Create demo posts
  const posts = [
    {
      user_id: "UM-200002",
      title: "Feeling overwhelmed with work lately",
      content: "It feels like the tasks keep piling up and I can't catch my breath. Just trying to remember to take it one step at a time, but it's hard today. Anyone else feeling this way?",
      mood_tag: "anxious",
      support_count: 12,
      comment_count: 12,
    },
    {
      user_id: "UM-300003",
      title: "Hard night, need some positive vibes",
      content: "Dealing with some personal setbacks and it's hitting harder than usual tonight. If you have any favorite quotes or just a kind word, I'd really appreciate it.",
      mood_tag: "need-support",
      support_count: 24,
      comment_count: 24,
    },
    {
      user_id: "UM-400004",
      title: "A small win today!",
      content: "I finally managed to go for a 15-minute walk after staying inside for three days. It wasn't much, but the fresh air felt incredible. Celebrating the tiny victories today.",
      mood_tag: "healing",
      support_count: 47,
      comment_count: 8,
      is_kindness: true,
    },
    {
      user_id: "UM-500005",
      title: "I got out of bed today",
      content: "It might sound small but today I managed to get out of bed and take a walk. Baby steps, right?",
      mood_tag: "victory",
      support_count: 89,
      comment_count: 15,
      is_kindness: true,
    },
    {
      user_id: "UM-600006",
      title: "Finding peace in the little things",
      content: "Today I sat in the garden and watched the birds for an hour. No phone, no noise. Just stillness. It felt like medicine for my soul.",
      mood_tag: "hopeful",
      support_count: 34,
      comment_count: 6,
      is_kindness: true,
    },
    {
      user_id: "UM-200002",
      title: "The loneliness feels heavy tonight",
      content: "Everyone seems to have someone, and I'm here scrolling through my phone alone. I know this feeling will pass, but right now it feels permanent.",
      mood_tag: "lonely",
      support_count: 56,
      comment_count: 19,
    },
    {
      user_id: "UM-300003",
      title: "Three months of therapy - progress report",
      content: "When I started therapy I could barely talk about my feelings. Now I'm learning to name my emotions and set boundaries. It's slow, but it's real progress.",
      mood_tag: "hopeful",
      support_count: 102,
      comment_count: 28,
      is_kindness: true,
    },
  ];

  for (const p of posts) {
    await sql`INSERT INTO posts (user_id, title, content, mood_tag, support_count, comment_count, is_kindness) 
              VALUES (${p.user_id}, ${p.title}, ${p.content}, ${p.mood_tag}, ${p.support_count}, ${p.comment_count}, ${p.is_kindness || false})`;
  }
  console.log("✅ Posts seeded");

  // Add some comments
  const comments = [
    { post_id: 1, user_id: "UM-500005", content: "You're not alone in this. I feel the same way about work sometimes. Take it easy on yourself 💙" },
    { post_id: 1, user_id: "UM-400004", content: "One step at a time. You've got this! Remember to breathe." },
    { post_id: 2, user_id: "UM-200002", content: "\"The night is darkest just before the dawn.\" Sending you all the love ❤️" },
    { post_id: 3, user_id: "UM-300003", content: "That's amazing! A 15-minute walk is a huge win. Keep going! 🌟" },
    { post_id: 4, user_id: "UM-600006", content: "Not small at all! Getting out of bed when you don't want to is one of the bravest things." },
    { post_id: 4, user_id: "UM-200002", content: "I'm so proud of you! Every step counts 💪" },
  ];

  for (const c of comments) {
    await sql`INSERT INTO comments (post_id, user_id, content) VALUES (${c.post_id}, ${c.user_id}, ${c.content})`;
  }
  console.log("✅ Comments seeded");

  // Add encouragements
  const encouragements = [
    "You survived 100% of your hardest days.",
    "You matter more than you think.",
    "Even small steps forward are progress.",
    "One step at a time is enough for me.",
    "You are stronger than you believe.",
    "It's okay to not be okay.",
    "Your feelings are valid.",
    "Tomorrow is a new beginning.",
    "You are not alone in this.",
    "Be gentle with yourself today.",
  ];

  for (const q of encouragements) {
    await sql`INSERT INTO encouragements (quote) VALUES (${q}) ON CONFLICT DO NOTHING`;
  }
  console.log("✅ Encouragements seeded");

  console.log("\n🎉 Database seeded successfully!");
}

seed().catch(console.error);
