import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import { motion } from "framer-motion";
import { Spinner, useToast } from "@chakra-ui/react";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { GoogleAuthProvider, getAuth, signInWithPopup } from "firebase/auth";
import { app } from "@/firebase";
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

const Register = () => {
  const router = useRouter();
  const toast = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim() || !email.trim() || !password) {
      setErrorMsg("Please fill in your name, email, and password.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password should be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post("/api/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (data.success) {
        toast({
          description: data.message || "Account created! Please sign in.",
          status: "success",
        });
        router.push("/Login");
      } else {
        setErrorMsg(data.message || "Could not create account.");
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Something went wrong while creating your account.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg("");
    setGoogleLoading(true);
    try {
      const auth = getAuth(app);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const { data } = await axios.post("/api/auth/registerByGoogle", {
        name: user.displayName,
        email: user.email,
      });

      if (data.success) {
        toast({
          description: data.message || "Account created! Sign in with Google.",
          status: "success",
        });
        router.push("/Login");
      } else {
        setErrorMsg(data.message || "Could not register with Google.");
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Google sign-up was cancelled or failed. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col">
      <Head>
        <title>Create account · ProjectNest</title>
      </Head>
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md"
        >
          <div className="pn-card p-6 sm:p-7 space-y-5">
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-bold text-ink-primary">
                Create your account
              </h1>
              <p className="text-sm text-ink-muted">
                Start leading projects or join your team workspace
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              {errorMsg && (
                <div className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                  {errorMsg}
                </div>
              )}

              <div>
                <label htmlFor="reg-name" className="pn-label">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  autoComplete="name"
                  className="pn-input"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="pn-label">
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="pn-input"
                />
              </div>

              <div>
                <label htmlFor="reg-password" className="pn-label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    autoComplete="new-password"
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
                    Create account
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
              Sign up with Google
            </button>

            <p className="text-center text-sm text-ink-secondary">
              Already have an account?{" "}
              <Link
                href="/Login"
                className="font-semibold text-brand hover:text-brand-hover"
              >
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Register;
