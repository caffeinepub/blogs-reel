import { Button } from "@/components/ui/button";
import { Film, Loader2, LogIn, LogOut, Plus } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface NavbarProps {
  isAdmin: boolean;
  onAddPost: () => void;
}

export function Navbar({ isAdmin, onAddPost }: NavbarProps) {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const isAuthenticated = !!identity;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 py-3 flex items-center justify-between">
      {/* Gradient fade behind nav */}
      <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.04_0.005_260/0.9)] to-transparent pointer-events-none" />

      {/* Logo */}
      <a
        href="/"
        data-ocid="nav.link"
        className="relative flex items-center gap-2.5 no-underline group"
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[oklch(0.72_0.18_196)] to-[oklch(0.58_0.22_220)] flex items-center justify-center shadow-lg shadow-[oklch(0.72_0.18_196/0.3)] group-hover:shadow-[oklch(0.72_0.18_196/0.5)] transition-shadow">
          <Film className="w-4 h-4 text-[oklch(0.06_0.01_260)]" />
        </div>
        <div className="relative">
          <span className="text-lg font-black tracking-tight text-white neon-text leading-none">
            Blogs
          </span>
          <span className="text-lg font-black tracking-tight text-[oklch(0.72_0.18_196)] leading-none ml-0.5">
            Reel
          </span>
        </div>
      </a>

      {/* Right actions */}
      <div className="relative flex items-center gap-2">
        {isAdmin && (
          <Button
            onClick={onAddPost}
            data-ocid="nav.primary_button"
            size="sm"
            className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-[oklch(0.72_0.18_196/0.3)] hover:shadow-[oklch(0.72_0.18_196/0.5)] transition-all text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            New Post
          </Button>
        )}

        {isInitializing ? (
          <div className="w-8 h-8 flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        ) : isAuthenticated ? (
          <Button
            onClick={clear}
            data-ocid="auth.button"
            variant="ghost"
            size="sm"
            className="gap-1.5 text-white/80 hover:text-white hover:bg-white/10 text-xs font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        ) : (
          <Button
            onClick={login}
            data-ocid="auth.button"
            size="sm"
            disabled={isLoggingIn}
            className="gap-1.5 glass-panel border-[oklch(0.72_0.18_196/0.4)] text-[oklch(0.85_0.12_196)] hover:text-white hover:border-[oklch(0.72_0.18_196/0.7)] hover:bg-[oklch(0.72_0.18_196/0.15)] transition-all text-xs font-semibold"
            variant="outline"
          >
            {isLoggingIn ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LogIn className="w-3.5 h-3.5" />
            )}
            {isLoggingIn ? "Signing in..." : "Sign In"}
          </Button>
        )}
      </div>
    </header>
  );
}
