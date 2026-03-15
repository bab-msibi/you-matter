import Link from "next/link";
import { getPosts } from "@/app/actions/posts";
import EncouragementBanner from "@/components/EncouragementBanner";
import PostCard from "@/components/PostCard";

export default async function HomePage() {
  const recentPosts = await getPosts(3);

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="hero-gradient min-h-[520px] flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-white/70 dark:bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-xs font-semibold text-primary mb-6">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  SAFE SPACE GUARANTEED
                </div>
                <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-6">
                  You <span className="text-primary">Matter</span>
                </h1>
                <p className="text-foreground/70 text-lg leading-relaxed mb-8 max-w-lg">
                  Another reason to stay. A safe space to share, listen,
                  and support each other. You don&apos;t have to walk this path alone.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/auth/register"
                    className="px-7 py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-semibold rounded-full hover:shadow-xl hover:shadow-primary/25 transition-all hover:-translate-y-0.5 flex items-center gap-2"
                  >
                    👥 Join the Community
                  </Link>
                  <Link
                    href="/community"
                    className="px-7 py-3.5 bg-white/80 dark:bg-white/10 backdrop-blur-sm text-foreground font-semibold rounded-full border border-border hover:shadow-lg transition-all hover:-translate-y-0.5 flex items-center gap-2"
                  >
                    📖 Read Stories
                  </Link>
                </div>
              </div>

              <div className="hidden md:block">
                <div className="relative">
                  <div className="rounded-2xl overflow-hidden shadow-2xl shadow-primary/10 bg-gradient-to-br from-primary/20 via-primary/10 to-secondary/20 p-8 min-h-[320px] flex items-end">
                    <div className="glass-card rounded-xl p-5 max-w-xs">
                      <p className="text-sm italic text-foreground/80 leading-relaxed">
                        &ldquo;I found hope here when I thought there was none left.
                        This community saved me.&rdquo;
                      </p>
                      <p className="text-xs text-primary mt-3 font-medium">
                        — Sarah, Member since 2023
                      </p>
                    </div>
                  </div>
                  <div className="absolute -top-4 -right-4 w-24 h-24 bg-secondary/20 rounded-full blur-2xl animate-float" />
                  <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-primary/10 rounded-full blur-2xl animate-float" style={{ animationDelay: "2s" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Encouragement Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <EncouragementBanner />
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-center mb-12">
          A Place for <span className="text-primary">Healing</span>
        </h2>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            {
              icon: "💬",
              title: "Share Your Story",
              desc: "Express your feelings anonymously in our supportive community.",
            },
            {
              icon: "❤️",
              title: "Give & Receive Support",
              desc: "React with empathy and caring to uplift those who need it.",
            },
            {
              icon: "🌱",
              title: "Grow Together",
              desc: "Celebrate small victories and find hope in shared experiences.",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-card-bg border border-border rounded-2xl p-6 text-center hover:shadow-lg hover:shadow-primary/5 transition-all hover:-translate-y-1"
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center text-2xl">
                {item.icon}
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
              <p className="text-sm text-foreground/60 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Posts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Community Stories
            </h2>
            <p className="text-muted text-sm mt-1">
              Voices of resilience and hope from our members
            </p>
          </div>
          <Link
            href="/community"
            className="text-primary text-sm font-medium hover:underline flex items-center gap-1"
          >
            View All Stories →
          </Link>
        </div>

        {recentPosts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentPosts.map((post) => (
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
            <div className="text-4xl mb-4">🌿</div>
            <h3 className="font-display text-xl font-semibold mb-2">
              Be the first to share
            </h3>
            <p className="text-muted text-sm mb-6">
              This community is waiting for your story.
            </p>
            <Link
              href="/community/create"
              className="inline-flex px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-full hover:shadow-lg transition-all"
            >
              ✍️ Write a Post
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
