import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import { motion } from "framer-motion";
import { Spinner, useToast } from "@chakra-ui/react";
import { Eye, EyeOff, Shield, Users, ArrowRight } from "lucide-react";
import { GoogleAuthProvider, getAuth, signInWithPopup } from "firebase/auth";
import { app } from "@/firebase";
import { useAuth } from "../../context/Auth";
import Navbar from "@/components/Navbar";

const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const Login = () => {
  const router = useRouter();
  const [, setUserAuth] = useAuth();
  const toast = useToast();

  const [leader, setLeader] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!router.isReady) return;
    const { role, demo } = router.query;
    if (role === "member") {
      setLeader(false);
      if (demo === "true") {
        setEmail("member1@gmail.com");
        setPassword("member1");
      }
    } else if (role === "leader") {
      setLeader(true);
      if (demo === "true") {
        setEmail("leader1@gmail.com");
        setPassword("leader1");
      }
    }
  }, [router.isReady, router.query]);

  const handleGoogleAuth = async () => {
    setErrorMsg("");
    setGoogleLoading(true);
    try {
      const auth = getAuth(app);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const { data } = await axios.post("/api/auth/loginByGoogle", {
        email: user.email,
        leader,
      });

      if (data.success) {
        localStorage.setItem("auth", JSON.stringify(data.user));
        setUserAuth({ user: data.user });
        toast({
          description: data.message || "Signed in successfully",
          status: "success",
        });
        router.push("/");
      } else {
        setErrorMsg(data.message || "Unable to sign in with Google.");
        toast({
          description: data.message,
          status: "error",
        });
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Google sign-in was cancelled or failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both your email and password.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post("/api/auth/login", {
        email: email.trim(),
        password,
        leader,
      });

      if (data.success) {
        localStorage.setItem("auth", JSON.stringify(data.user));
        setUserAuth({ user: data.user });
        toast({
          description: data.message || "Welcome back!",
          status: "success",
        });
        router.push("/");
      } else {
        setErrorMsg(data.message || "Invalid email or password.");
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoRole) => {
    setErrorMsg("");
    if (demoRole === "leader") {
      setLeader(true);
      setEmail("leader1@gmail.com");
      setPassword("leader1");
    } else {
      setLeader(false);
      setEmail("member1@gmail.com");
      setPassword("member1");
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col">
      <Head>
        <title>Sign in · ProjectNest</title>
      </Head>
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md"
        >
          <div className="pn-card p-6 sm:p-7 space-y-4">
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-bold text-ink-primary">Welcome back</h1>
              <p className="text-sm text-ink-muted">
                Choose your role and sign in to your workspace
              </p>
            </div>

            {/* Role segmented control */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-surface-subtle border border-surface-border">
              <button
                type="button"
                onClick={() => setLeader(true)}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  leader
                    ? "bg-white text-ink-primary shadow-card"
                    : "text-ink-muted hover:text-ink-primary"
                }`}
              >
                <Shield className="w-4 h-4" />
                Team Leader
              </button>
              <button
                type="button"
                onClick={() => setLeader(false)}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  !leader
                    ? "bg-white text-ink-primary shadow-card"
                    : "text-ink-muted hover:text-ink-primary"
                }`}
              >
                <Users className="w-4 h-4" />
                Team Member
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              {errorMsg && (
                <div className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                  {errorMsg}
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="pn-label">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="pn-input"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="pn-label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="pn-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink-secondary"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="pn-btn-primary w-full py-3"
              >
                {loading ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    Sign in as {leader ? "Leader" : "Member"}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-surface-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3 bg-white text-ink-faint uppercase tracking-wider font-medium">
                  Or continue with
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={googleLoading}
              className="pn-btn-secondary w-full py-2.5"
            >
              {googleLoading ? <Spinner size="xs" /> : <GoogleIcon />}
              Continue with Google
            </button>

            {/* Quick demo fill */}
            <div className="rounded-xl bg-surface-canvas border border-surface-border p-3.5 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Quick demo fill
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("leader")}
                  className="text-xs font-medium py-1.5 px-2.5 rounded-lg bg-white border border-surface-border hover:border-brand hover:text-brand transition-colors"
                >
                  Leader Demo
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("member")}
                  className="text-xs font-medium py-1.5 px-2.5 rounded-lg bg-white border border-surface-border hover:border-brand hover:text-brand transition-colors"
                >
                  Member Demo
                </button>
              </div>
            </div>

            <p className="text-center text-sm text-ink-secondary">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-brand hover:text-brand-hover"
              >
                Create one
              </Link>
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Login;
