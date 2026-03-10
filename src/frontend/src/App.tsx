import { Toaster } from "@/components/ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { BlogPost } from "./backend.d";
import { AdminPostModal } from "./components/AdminPostModal";
import { Navbar } from "./components/Navbar";
import { ReelCard } from "./components/ReelCard";
import { ReelSkeleton } from "./components/ReelSkeleton";
import { useActor } from "./hooks/useActor";
import { useCreatePost, useGetPosts, useIsAdmin } from "./hooks/useQueries";

const SEED_POSTS = [
  {
    title: "Morning Routine Hacks",
    author: "Alex Rivera",
    description: "5 simple habits that changed my mornings forever.",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    tags: ["lifestyle", "morning", "habits"],
    categories: ["Lifestyle"],
  },
  {
    title: "Quick Coding Tips",
    author: "Dev Maya",
    description:
      "Boost your productivity with these lesser-known VS Code shortcuts.",
    videoUrl: "https://www.youtube.com/embed/jNQXAC9IVRw",
    tags: ["coding", "tips", "vscode"],
    categories: ["Technology"],
  },
  {
    title: "Street Food Diaries",
    author: "Foodie Sam",
    description: "Exploring hidden gems in the city, one bite at a time.",
    videoUrl: "https://www.youtube.com/embed/9bZkp7q19f0",
    tags: ["food", "travel", "street food"],
    categories: ["Food"],
  },
  {
    title: "Fitness in 60 Seconds",
    author: "Coach Priya",
    description: "No gym? No problem. Full body workout you can do anywhere.",
    videoUrl: "https://www.youtube.com/embed/2vjPBrBU-TM",
    tags: ["fitness", "workout", "health"],
    categories: ["Health"],
  },
  {
    title: "Mindfulness Moment",
    author: "Zen Studio",
    description: "A quick breathing exercise to reset your focus mid-day.",
    videoUrl: "https://www.youtube.com/embed/inpok4MKVLM",
    tags: ["mindfulness", "wellness", "breathwork"],
    categories: ["Wellness"],
  },
];

export default function App() {
  const { actor, isFetching: actorFetching } = useActor();
  const {
    data: posts,
    isLoading: postsLoading,
    refetch: refetchPosts,
  } = useGetPosts(50);
  const { data: isAdmin } = useIsAdmin();
  const createPost = useCreatePost();

  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [postCount, setPostCount] = useState(0);
  const seededRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Seed data on first load
  useEffect(() => {
    if (!actor || actorFetching || seededRef.current || postsLoading) return;
    if (posts === undefined) return;

    void (async () => {
      if (posts.length > 0) return;
      seededRef.current = true;
      setSeeding(true);
      try {
        await Promise.all(
          SEED_POSTS.map((p) =>
            createPost.mutateAsync({
              title: p.title,
              author: p.author,
              description: p.description,
              videoUrl: p.videoUrl,
              tags: p.tags,
              categories: p.categories,
            }),
          ),
        );
        await refetchPosts();
      } catch (_err) {
        toast.error("Failed to load initial posts");
      } finally {
        setSeeding(false);
      }
    })();
  }, [actor, actorFetching, posts, postsLoading, createPost, refetchPosts]);

  // Sync post count to trigger observer re-setup
  useEffect(() => {
    setPostCount(posts?.length ?? 0);
  }, [posts]);

  // Track active reel index via IntersectionObserver
  useEffect(() => {
    const container = containerRef.current;
    if (!container || postCount === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.reelIndex);
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        }
      },
      {
        root: container,
        threshold: 0.6,
      },
    );

    const items = container.querySelectorAll("[data-reel-index]");
    for (const item of items) {
      observer.observe(item);
    }

    return () => observer.disconnect();
  }, [postCount]);

  const handleAddPost = useCallback(() => {
    setEditingPost(null);
    setAdminModalOpen(true);
  }, []);

  const handleEditPost = useCallback((post: BlogPost) => {
    setEditingPost(post);
    setAdminModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setAdminModalOpen(false);
    setEditingPost(null);
  }, []);

  const isLoading = postsLoading || actorFetching || seeding;

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[oklch(0.04_0.005_260)]">
      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          style: {
            background: "oklch(0.14 0.01 260)",
            border: "1px solid oklch(0.25 0.02 196 / 0.4)",
            color: "oklch(0.96 0.005 80)",
          },
        }}
      />

      <Navbar isAdmin={isAdmin ?? false} onAddPost={handleAddPost} />

      {/* Reel container */}
      <div ref={containerRef} className="reel-container w-full h-[100dvh]">
        {isLoading ? (
          <>
            <ReelSkeleton />
            <ReelSkeleton />
          </>
        ) : posts && posts.length > 0 ? (
          posts.map((post, idx) => (
            <div
              key={post.id.toString()}
              data-reel-index={idx}
              className="reel-item"
            >
              <ReelCard
                post={post}
                index={idx}
                isAdmin={isAdmin ?? false}
                onEditPost={handleEditPost}
                isActive={activeIndex === idx}
              />
            </div>
          ))
        ) : (
          <div
            data-ocid="reel.empty_state"
            className="reel-item flex flex-col items-center justify-center text-center px-8"
          >
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[oklch(0.72_0.18_196/0.2)] to-[oklch(0.65_0.28_340/0.2)] border border-[oklch(0.72_0.18_196/0.3)] flex items-center justify-center">
                  <span className="text-4xl">📹</span>
                </div>
                <h2 className="text-2xl font-bold text-white">No posts yet</h2>
                <p className="text-muted-foreground max-w-xs text-sm">
                  {isAdmin
                    ? "Create your first video blog post to get started."
                    : "Check back soon for exciting video content!"}
                </p>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={handleAddPost}
                    className="mt-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-[oklch(0.72_0.18_196/0.3)]"
                  >
                    Create First Post
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Scroll indicator dots - right side */}
      {posts && posts.length > 1 && (
        <div className="fixed right-2 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-1.5">
          {posts.slice(0, Math.min(posts.length, 10)).map((post, idx) => (
            <button
              type="button"
              key={post.id.toString()}
              onClick={() => {
                const container = containerRef.current;
                if (!container) return;
                const items = container.querySelectorAll("[data-reel-index]");
                const target = items[idx] as HTMLElement;
                if (target) {
                  target.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className={`w-1 rounded-full transition-all duration-300 ${
                activeIndex === idx
                  ? "h-5 bg-[oklch(0.72_0.18_196)]"
                  : "h-1.5 bg-white/25 hover:bg-white/50"
              }`}
              aria-label={`Go to reel ${idx + 1}`}
            />
          ))}
        </div>
      )}

      {/* Footer */}
      <footer className="fixed bottom-2 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
        <p className="text-[0.65rem] text-white/25 text-center">
          &copy; {new Date().getFullYear()} Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="text-white/40 hover:text-white/60 pointer-events-auto transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      {/* Admin Modal */}
      <AdminPostModal
        open={adminModalOpen}
        onClose={handleModalClose}
        editPost={editingPost}
      />
    </div>
  );
}
