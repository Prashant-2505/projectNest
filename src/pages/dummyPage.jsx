import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { Shield, Users, Copy, Check, ArrowRight } from "lucide-react";
import { useToast } from "@chakra-ui/react";
import Navbar from "@/components/Navbar";
import { copyToClipboard } from "@/utils/helpers";

const DEMO_ACCOUNTS = [
  {
    role: "leader",
    title: "Team Leader",
    description:
      "Create projects, manage join requests, assign tasks, leave feedback, and approve completions.",
    email: "leader1@gmail.com",
    password: "leader1",
    icon: Shield,
    accent: "bg-brand-soft text-brand",
  },
  {
    role: "member",
    title: "Team Member",
    description:
      "Join workspaces by ID, track assigned tasks, submit completed work for review, and chat with the team.",
    email: "member1@gmail.com",
    password: "member1",
    icon: Users,
    accent: "bg-emerald-50 text-emerald-700",
  },
];

const DummyPage = () => {
  const toast = useToast();
  const [copiedKey, setCopiedKey] = useState("");

  const handleCopy = async (value, key) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      toast({ description: "Copied to clipboard", status: "success", duration: 1500 });
      setTimeout(() => setCopiedKey(""), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col">
      <Head>
        <title>Demo Access · ProjectNest</title>
      </Head>
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="pn-badge bg-brand-soft text-brand">Sandbox Preview</span>
          <h1 className="text-3xl font-bold text-ink-primary">
            Explore ProjectNest with demo accounts
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary">
            Jump straight in with either role — credentials are pre-filled when
            you launch the sign-in screen.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DEMO_ACCOUNTS.map((account) => {
            const Icon = account.icon;
            return (
              <div
                key={account.role}
                className="pn-card p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center ${account.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-lg text-ink-primary">
                        {account.title}
                      </h2>
                      <p className="text-xs text-ink-muted">Demo credentials</p>
                    </div>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {account.description}
                  </p>

                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-surface-canvas border border-surface-border px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                          Email
                        </p>
                        <p className="font-mono text-xs text-ink-primary truncate">
                          {account.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(account.email, `${account.role}-email`)}
                        className="p-1.5 rounded-lg hover:bg-white text-ink-muted hover:text-ink-primary transition-colors"
                        aria-label="Copy email"
                      >
                        {copiedKey === `${account.role}-email` ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl bg-surface-canvas border border-surface-border px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                          Password
                        </p>
                        <p className="font-mono text-xs text-ink-primary truncate">
                          {account.password}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(account.password, `${account.role}-pw`)}
                        className="p-1.5 rounded-lg hover:bg-white text-ink-muted hover:text-ink-primary transition-colors"
                        aria-label="Copy password"
                      >
                        {copiedKey === `${account.role}-pw` ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/Login?role=${account.role}&demo=true`}
                  className="pn-btn-primary w-full py-3"
                >
                  Use {account.title} account
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default DummyPage;
