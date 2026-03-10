import { Edit3, Eye, Heart, Pause, Play, Share2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import type { BlogPost } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useHasLiked, useLikePost, useUnlikePost } from "../hooks/useQueries";

interface ReelCardProps {
  post: BlogPost;
  index: number;
  isAdmin: boolean;
  onEditPost: (post: BlogPost) => void;
  isActive: boolean;
}

function formatCount(n: bigint): string {
  const num = Number(n);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

export function ReelCard({
  post,
  index,
  isAdmin,
  onEditPost,
  isActive,
}: ReelCardProps) {
  const { identity, login } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const [optimisticLiked, setOptimisticLiked] = useState<boolean | null>(null);
  const [optimisticCount, setOptimisticCount] = useState<bigint | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const [showPlayOverlay, setShowPlayOverlay] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const { data: hasLikedData } = useHasLiked(post.id, isAuthenticated);
  const likePost = useLikePost();
  const unlikePost = useUnlikePost();

  const isLiked =
    optimisticLiked !== null ? optimisticLiked : (hasLikedData ?? false);
  const likeCount = optimisticCount !== null ? optimisticCount : post.likes;

  const handleLike = useCallback(async () => {
    if (!isAuthenticated) {
      toast.info("Sign in to like posts", {
        action: {
          label: "Sign In",
          onClick: login,
        },
      });
      return;
    }

    const prevLiked = isLiked;
    const prevCount = likeCount;
    const newLiked = !prevLiked;
    const newCount = newLiked ? prevCount + BigInt(1) : prevCount - BigInt(1);

    // Optimistic update
    setOptimisticLiked(newLiked);
    setOptimisticCount(newCount);

    // Trigger animation
    if (newLiked) {
      setLikeAnimating(true);
      setTimeout(() => setLikeAnimating(false), 400);
    }

    try {
      if (newLiked) {
        await likePost.mutateAsync(post.id);
      } else {
        await unlikePost.mutateAsync(post.id);
      }
    } catch {
      // Rollback on error
      setOptimisticLiked(prevLiked);
      setOptimisticCount(prevCount);
      toast.error("Failed to update like");
    }
  }, [
    isAuthenticated,
    isLiked,
    likeCount,
    login,
    likePost,
    unlikePost,
    post.id,
  ]);

  const handleShare = useCallback(() => {
    const shareText = `Check out "${post.title}" by ${post.author}`;
    if (navigator.share) {
      void navigator.share({ title: post.title, text: shareText });
    } else {
      void navigator.clipboard.writeText(shareText);
      toast.success("Copied to clipboard!");
    }
  }, [post.title, post.author]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      setShowPlayOverlay(true);
      setTimeout(() => setShowPlayOverlay(false), 800);
      return next;
    });
  }, []);

  // Build video URL with autoplay based on active state
  const videoSrc = (() => {
    const url = new URL(post.videoUrl);
    url.searchParams.set("autoplay", isActive && isPlaying ? "1" : "0");
    url.searchParams.set("mute", "1");
    url.searchParams.set("loop", "1");
    url.searchParams.set("controls", "0");
    url.searchParams.set("rel", "0");
    url.searchParams.set("modestbranding", "1");
    url.searchParams.set("playsinline", "1");
    return url.toString();
  })();

  const ocidIndex = index + 1;

  return (
    <div
      data-ocid={`reel.item.${ocidIndex}`}
      className="reel-item relative w-full overflow-hidden bg-[oklch(0.04_0.005_260)]"
    >
      {/* Video Layer */}
      <div className="absolute inset-0 w-full h-full">
        <iframe
          ref={iframeRef}
          src={videoSrc}
          className="w-full h-full border-0 pointer-events-none"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          title={post.title}
          style={{ border: "none" }}
        />
      </div>
      {/* Play/pause tap overlay */}
      <button
        type="button"
        className="absolute inset-0 w-full h-full bg-transparent border-0 cursor-pointer z-[5]"
        onClick={togglePlay}
        aria-label={isPlaying ? "Pause video" : "Play video"}
      />

      {/* Gradient overlays */}
      <div className="reel-gradient-top absolute inset-0 top-0 left-0 right-0 h-28 pointer-events-none z-10" />
      <div className="reel-gradient-bottom absolute bottom-0 left-0 right-0 h-[55%] pointer-events-none z-10" />

      {/* Play/Pause overlay */}
      <AnimatePresence>
        {showPlayOverlay && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.3 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
          >
            <div className="bg-black/40 rounded-full p-5 backdrop-blur-sm">
              {isPlaying ? (
                <Play className="w-10 h-10 text-white fill-white" />
              ) : (
                <Pause className="w-10 h-10 text-white fill-white" />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin edit button */}
      {isAdmin && (
        <button
          type="button"
          onClick={() => onEditPost(post)}
          className="absolute top-16 right-4 z-30 glass-panel rounded-full p-2 text-[oklch(0.85_0.15_196)] hover:text-primary hover:bg-[oklch(0.72_0.18_196/0.2)] transition-all"
          aria-label="Edit post"
        >
          <Edit3 className="w-4 h-4" />
        </button>
      )}

      {/* Right action column */}
      <div className="absolute right-3 bottom-32 z-20 flex flex-col items-center gap-5">
        {/* Like button */}
        <button
          type="button"
          data-ocid={`reel.like_button.${ocidIndex}`}
          onClick={handleLike}
          className="flex flex-col items-center gap-1 group"
          aria-label={isLiked ? "Unlike" : "Like"}
        >
          <div
            className={`relative p-2 rounded-full transition-all duration-200 ${
              isLiked ? "bg-[oklch(0.65_0.28_340/0.2)]" : "hover:bg-white/10"
            }`}
          >
            <Heart
              className={`w-7 h-7 transition-all duration-200 ${
                likeAnimating ? "like-pulse" : ""
              } ${
                isLiked
                  ? "fill-[oklch(0.72_0.28_340)] text-[oklch(0.72_0.28_340)]"
                  : "text-white group-hover:text-[oklch(0.85_0.2_340)]"
              }`}
            />
            {likeAnimating && (
              <span className="absolute inset-0 rounded-full bg-[oklch(0.65_0.28_340/0.3)] animate-ping" />
            )}
          </div>
          <span className="text-xs font-semibold text-white/90 drop-shadow">
            {formatCount(likeCount)}
          </span>
        </button>

        {/* Views */}
        <div className="flex flex-col items-center gap-1">
          <div className="p-2 rounded-full hover:bg-white/10 transition-all">
            <Eye className="w-7 h-7 text-white/80" />
          </div>
          <span className="text-xs font-semibold text-white/80 drop-shadow">
            {formatCount(post.views)}
          </span>
        </div>

        {/* Share */}
        <button
          type="button"
          onClick={handleShare}
          className="flex flex-col items-center gap-1 group"
          aria-label="Share"
        >
          <div className="p-2 rounded-full hover:bg-white/10 transition-all">
            <Share2 className="w-7 h-7 text-white/80 group-hover:text-primary transition-colors" />
          </div>
          <span className="text-xs font-semibold text-white/80 drop-shadow">
            Share
          </span>
        </button>
      </div>

      {/* Bottom info panel */}
      <div className="absolute bottom-0 left-0 right-0 z-20 px-4 pb-6 pt-8 pr-20">
        {/* Author */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[oklch(0.72_0.18_196)] to-[oklch(0.65_0.28_340)] flex items-center justify-center text-xs font-bold text-[oklch(0.06_0.01_260)] flex-shrink-0">
            {post.author.charAt(0).toUpperCase()}
          </div>
          <span className="text-white font-semibold text-sm drop-shadow">
            {post.author}
          </span>
        </div>

        {/* Title */}
        <h2 className="text-white font-bold text-lg leading-snug drop-shadow-lg mb-1.5 line-clamp-2">
          {post.title}
        </h2>

        {/* Description */}
        <p className="text-white/75 text-sm leading-relaxed mb-3 line-clamp-2 drop-shadow">
          {post.description}
        </p>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="tag-pill">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
