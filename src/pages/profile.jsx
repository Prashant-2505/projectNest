import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import { Spinner, useToast } from "@chakra-ui/react";
import {
  ArrowLeft,
  Mail,
  Shield,
  Users,
  Save,
  LogOut,
  FolderKanban,
  Award,
} from "lucide-react";
import { useAuth } from "../../context/Auth";
import verifyAuth from "../../middleware/verifyAuth";
import Navbar from "@/components/Navbar";
import Avatar from "@/components/Avatar";

const Profile = () => {
  const [userAuth, setUserAuth, authLoading] = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [name, setName] = useState("");
  const [pic, setPic] = useState("");
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!userAuth?.user) {
      router.push("/Login");
      return;
    }
    setName(userAuth.user.name || "");
    setPic(
      userAuth.user.pic && !userAuth.user.pic.includes("anonymous-avatar-icon")
        ? userAuth.user.pic
        : ""
    );

    const checkSession = async () => {
      const isValid = await verifyAuth(userAuth.user);
      if (!isValid) {
        router.push("/Login");
      }
    };
    checkSession();
  }, [authLoading, userAuth?.user?.id]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ description: "Display name cannot be empty", status: "warning" });
      return;
    }

    setSaving(true);
    try {
      const { data } = await axios.put(
        `/api/auth/updateProfile?userId=${userAuth.user.id}`,
        {
          name: name.trim(),
          pic: pic.trim() || undefined,
        }
      );

      if (data.success && data.user) {
        const updatedUser = {
          ...userAuth.user,
          name: data.user.name,
          pic: data.user.pic,
          projects: data.user.projects || userAuth.user.projects,
        };
        setUserAuth({ user: updatedUser });
        localStorage.setItem("auth", JSON.stringify(updatedUser));
        toast({ description: "Profile updated successfully", status: "success" });
      } else {
        toast({
          description: data.message || "Could not update profile",
          status: "error",
        });
      }
    } catch (error) {
      console.error(error);
      toast({ description: "Failed to save profile changes", status: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await axios.get("/api/auth/logout");
    } catch {
      // Proceed clearing client session
    } finally {
      localStorage.removeItem("auth");
      localStorage.removeItem("project");
      setUserAuth(null);
      setLoggingOut(false);
      toast({ description: "Signed out successfully", status: "success" });
      router.push("/");
    }
  };

  const isLeader = Boolean(userAuth?.user?.leader);
  const projectCount = Array.isArray(userAuth?.user?.projects)
    ? userAuth.user.projects.length
    : 0;

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col">
      <Head>
        <title>Profile · ProjectNest</title>
      </Head>
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to projects
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Summary Card */}
          <div className="pn-card p-6 flex flex-col items-center text-center gap-4">
            <Avatar
              name={name || userAuth?.user?.name}
              email={userAuth?.user?.email}
              src={pic || userAuth?.user?.pic}
              size="xl"
            />
            <div className="space-y-1 min-w-0 w-full">
              <h1 className="text-xl font-bold text-ink-primary truncate">
                {userAuth?.user?.name || "User"}
              </h1>
              <p className="text-xs text-ink-muted truncate flex items-center justify-center gap-1.5">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                {userAuth?.user?.email}
              </p>
            </div>

            <span
              className={`pn-badge ${
                isLeader
                  ? "bg-brand-soft text-brand"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {isLeader ? (
                <Shield className="w-3.5 h-3.5" />
              ) : (
                <Users className="w-3.5 h-3.5" />
              )}
              {isLeader ? "Team Leader" : "Team Member"}
            </span>

            <div className="w-full pt-4 border-t border-surface-border grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-surface-canvas p-3">
                <FolderKanban className="w-4 h-4 text-brand mx-auto mb-1" />
                <p className="text-lg font-bold text-ink-primary font-display">
                  {projectCount}
                </p>
                <p className="text-[11px] text-ink-muted">Projects</p>
              </div>
              <div className="rounded-xl bg-surface-canvas p-3">
                <Award className="w-4 h-4 text-amber-500 mx-auto mb-1" />
                <p className="text-lg font-bold text-ink-primary font-display">
                  {isLeader ? "Lead" : "Core"}
                </p>
                <p className="text-[11px] text-ink-muted">Role Tier</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="pn-btn-secondary w-full text-red-600 hover:bg-red-50 hover:border-red-200 mt-1"
            >
              {loggingOut ? (
                <Spinner size="xs" />
              ) : (
                <>
                  <LogOut className="w-4 h-4" />
                  Sign out
                </>
              )}
            </button>
          </div>

          {/* Account Settings Form */}
          <div className="md:col-span-2 pn-card p-6 sm:p-7 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-ink-primary">
                Account Settings
              </h2>
              <p className="text-sm text-ink-muted mt-0.5">
                Update how your name and avatar appear to teammates across workspaces.
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label htmlFor="profile-name" className="pn-label">
                  Display Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pn-input"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label htmlFor="profile-email" className="pn-label">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={userAuth?.user?.email || ""}
                  readOnly
                  className="pn-input bg-surface-subtle text-ink-secondary cursor-not-allowed"
                />
                <p className="text-[11px] text-ink-faint mt-1">
                  Email addresses cannot be changed right now.
                </p>
              </div>

              <div>
                <label htmlFor="profile-pic" className="pn-label">
                  Avatar Image URL (optional)
                </label>
                <input
                  id="profile-pic"
                  type="url"
                  value={pic}
                  onChange={(e) => setPic(e.target.value)}
                  className="pn-input"
                  placeholder="https://example.com/your-photo.jpg"
                />
                <p className="text-[11px] text-ink-faint mt-1">
                  Leave empty to use your auto-generated initials avatar.
                </p>
              </div>

              <div className="pt-3 border-t border-surface-border flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="pn-btn-primary px-5"
                >
                  {saving ? (
                    <Spinner size="xs" />
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
