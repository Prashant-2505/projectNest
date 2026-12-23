import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Menu, X, LogOut, User, FolderKanban, Plus } from "lucide-react";
import axios from "axios";
import { useToast } from "@chakra-ui/react";
import { useAuth } from "../../context/Auth";
import BrandMark from "./BrandMark";
import Avatar from "./Avatar";

const Navbar = () => {
  const router = useRouter();
  const toast = useToast();
  const [userAuth, setUserAuth] = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoggedIn = Boolean(userAuth?.user);
  const isLeader = Boolean(userAuth?.user?.leader);

  const handleLogout = async () => {
    try {
      await axios.get("/api/auth/logout");
    } catch {
      // Proceed clearing client session even if server cookie clear fails
    }
    localStorage.removeItem("auth");
    localStorage.removeItem("project");
    setUserAuth(null);
    setMobileOpen(false);
    toast({
      description: "Signed out successfully",
      status: "success",
    });
    router.push("/");
  };

  const navLinkClass = (path) =>
    `text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
      router.pathname === path
        ? "text-ink-primary bg-surface-subtle"
        : "text-ink-secondary hover:text-ink-primary hover:bg-surface-subtle/70"
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-surface-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0 focus:outline-none">
          <BrandMark size={32} />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {isLoggedIn ? (
            <>
              <Link href="/" className={navLinkClass("/")}>
                Projects
              </Link>
              {isLeader && (
                <Link href="/createproject" className={navLinkClass("/createproject")}>
                  New Project
                </Link>
              )}
              <Link href="/profile" className={navLinkClass("/profile")}>
                Profile
              </Link>
            </>
          ) : (
            <>
              <Link href="/#features" className={navLinkClass("/#features")}>
                Features
              </Link>
              <Link href="/#workflow" className={navLinkClass("/#workflow")}>
                How it works
              </Link>
              <Link href="/dummyPage" className={navLinkClass("/dummyPage")}>
                Demo Access
              </Link>
            </>
          )}
        </nav>

        {/* Desktop right actions */}
        <div className="hidden md:flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-surface-border hover:border-surface-borderStrong hover:bg-surface-subtle transition-colors"
              >
                <Avatar
                  name={userAuth.user.name}
                  email={userAuth.user.email}
                  src={userAuth.user.pic}
                  size="xs"
                />
                <span className="text-sm font-medium text-ink-primary max-w-[130px] truncate">
                  {userAuth.user.name || "Account"}
                </span>
                <span className="text-[10px] uppercase tracking-wide font-semibold px-1.5 py-0.5 rounded bg-brand-soft text-brand">
                  {isLeader ? "Leader" : "Member"}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-xl text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link href="/Login" className="pn-btn-ghost">
                Sign in
              </Link>
              <Link href="/register" className="pn-btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-xl text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="md:hidden border-t border-surface-border bg-white px-4 py-4 space-y-2 shadow-card">
          {isLoggedIn ? (
            <>
              <div className="flex items-center gap-3 px-2 py-2 mb-2 border-b border-surface-border">
                <Avatar
                  name={userAuth.user.name}
                  email={userAuth.user.email}
                  src={userAuth.user.pic}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink-primary truncate">
                    {userAuth.user.name}
                  </p>
                  <p className="text-xs text-ink-muted truncate">
                    {isLeader ? "Team Leader" : "Team Member"}
                  </p>
                </div>
              </div>
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-primary hover:bg-surface-subtle"
              >
                <FolderKanban className="w-4 h-4 text-ink-muted" />
                All Projects
              </Link>
              {isLeader && (
                <Link
                  href="/createproject"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-primary hover:bg-surface-subtle"
                >
                  <Plus className="w-4 h-4 text-ink-muted" />
                  New Project
                </Link>
              )}
              <Link
                href="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-primary hover:bg-surface-subtle"
              >
                <User className="w-4 h-4 text-ink-muted" />
                Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/#features"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
              >
                Features
              </Link>
              <Link
                href="/#workflow"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
              >
                How it works
              </Link>
              <Link
                href="/dummyPage"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
              >
                Demo Access
              </Link>
              <div className="pt-2 flex flex-col gap-2">
                <Link
                  href="/Login"
                  onClick={() => setMobileOpen(false)}
                  className="pn-btn-secondary w-full"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="pn-btn-primary w-full"
                >
                  Get started
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
