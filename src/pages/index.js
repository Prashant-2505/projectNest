import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import { Spinner, useToast } from "@chakra-ui/react";
import {
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  MessageSquare,
  Plus,
  Search,
  UserPlus,
  Users,
  Video,
  Layers,
  Clock,
} from "lucide-react";
import { useSocket } from "../../context/socket";
import { useAuth } from "../../context/Auth";
import Navbar from "@/components/Navbar";
import BrandMark from "@/components/BrandMark";
import ProjectDetails from "@/components/ProjectDetails";
import { getTaskStats } from "@/utils/helpers";

const FEATURES = [
  {
    icon: FolderKanban,
    title: "Structured workspaces",
    description:
      "Keep every project brief, tech stack, repository link, and timeline organized in one shared hub.",
  },
  {
    icon: CheckCircle2,
    title: "Review-driven tasks",
    description:
      "Assign tasks with deadlines and priority levels, collect submissions, leave feedback, and approve completions.",
  },
  {
    icon: Users,
    title: "Controlled team access",
    description:
      "Share a unique project ID so teammates can request to join — approve or decline requests in real time.",
  },
  {
    icon: MessageSquare,
    title: "Direct team chat",
    description:
      "Discuss blockers and ideas instantly with teammates via real-time socket messaging right inside each project.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create a workspace",
    description: "Set up your project name, summary, stack tags, and reference links in under a minute.",
  },
  {
    step: "02",
    title: "Invite your team",
    description: "Share your project ID with collaborators and approve join requests from one notification panel.",
  },
  {
    step: "03",
    title: "Track & ship together",
    description: "Delegate tasks, review deliverables, message teammates, and launch sync meetings seamlessly.",
  },
];

export default function Home() {
  const socket = useSocket();
  const [userAuth, , authLoading] = useAuth();
  const toast = useToast();
  const router = useRouter();

  const [projectDetails, setProjectDetails] = useState([]);
  const [memberProject, setMemberProject] = useState([]);
  const [loading, setLoading] = useState(false);
  const [joining, setJoining] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const isLeader = Boolean(userAuth?.user?.leader);
  const activeProjects = isLeader ? projectDetails : memberProject;

  useEffect(() => {
    if (socket && userAuth?.user?.id) {
      socket.emit("join chat", userAuth.user.id);
    }
  }, [socket, userAuth?.user?.id]);

  const fetchMemberProject = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/project/getMemberProject?id=${userAuth?.user?.id}`
      );
      if (!response.ok) throw new Error("Failed to fetch member projects");
      const data = await response.json();
      if (data.success) {
        setMemberProject(Array.isArray(data.existingProjects) ? data.existingProjects : []);
      } else {
        setMemberProject([]);
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Could not load projects",
        description: "Please try refreshing the page.",
        status: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProject = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/project/getProject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leaderId: userAuth?.user?.id }),
      });
      if (!response.ok) throw new Error("Failed to fetch project details");
      const data = await response.json();
      if (data.success) {
        setProjectDetails(Array.isArray(data.existingProject) ? data.existingProject : []);
      } else {
        setProjectDetails([]);
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Could not load projects",
        description: "Please try refreshing the page.",
        status: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userAuth?.user?.id) return;
    if (userAuth.user.leader) {
      handleProject();
    } else {
      fetchMemberProject();
    }
  }, [userAuth?.user?.id, userAuth?.user?.leader]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeProjects;
    return activeProjects.filter(
      (project) =>
        project?.name?.toLowerCase().includes(q) ||
        project?.description?.toLowerCase().includes(q) ||
        (Array.isArray(project?.tech) &&
          project.tech.some((t) => t.toLowerCase().includes(q)))
    );
  }, [activeProjects, searchQuery]);

  const aggregateStats = useMemo(() => {
    let totalTasks = 0;
    let completedTasks = 0;
    let inReviewTasks = 0;

    for (const proj of activeProjects) {
      const s = getTaskStats(proj?.task);
      totalTasks += s.total;
      completedTasks += s.completed;
      inReviewTasks += s.review;
    }

    return {
      projects: activeProjects.length,
      totalTasks,
      completedTasks,
      inReviewTasks,
    };
  }, [activeProjects]);

  const projectJoiningReq = async (e) => {
    if (e) e.preventDefault();
    const cleanedId = projectId.trim();
    if (cleanedId.length !== 24) {
      toast({
        description: "Project IDs are 24 characters long. Please check and try again.",
        status: "warning",
      });
      return;
    }

    try {
      setJoining(true);
      const { data } = await axios.post("/api/project/verifyProject", {
        projectId: cleanedId,
      });

      if (!data.success) {
        toast({
          title: "Project not found",
          description: "No project matched that ID. Double-check with your team leader.",
          status: "warning",
        });
        return;
      }

      const { data: joinData } = await axios.post("/api/auth/joinUserRequest", {
        name: userAuth?.user?.name,
        email: userAuth?.user?.email,
        projectId: cleanedId,
      });

      if (joinData.success) {
        toast({
          title: "Joined workspace",
          description: joinData.message || "Welcome back!",
          status: "success",
        });
        setProjectId("");
        router.push(`/project?id=${cleanedId}`);
      } else {
        if (socket) {
          socket.emit("new member joinded request", {
            data: {
              name: userAuth?.user?.name,
              email: userAuth?.user?.email,
              projectId: cleanedId,
            },
          });
        }
        toast({
          title: "Request sent",
          description: joinData.message,
          status: "info",
        });
        setProjectId("");
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Something went wrong",
        description: "Unable to send join request right now.",
        status: "error",
      });
    } finally {
      setJoining(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-surface-canvas flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" thickness="3px" color="blue.600" emptyColor="gray.200" />
        <p className="text-sm text-ink-muted">Loading ProjectNest…</p>
      </div>
    );
  }

  // Logged-in dashboard view
  if (userAuth?.user) {
    return (
      <div className="min-h-screen bg-surface-canvas text-ink-primary flex flex-col">
        <Head>
          <title>Projects Dashboard · ProjectNest</title>
        </Head>
        <Navbar />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Welcome header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand mb-1">
                {isLeader ? "Leader Workspace" : "Member Workspace"}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-ink-primary">
                Welcome back, {userAuth.user.name?.split(" ")[0] || "there"}
              </h1>
              <p className="text-sm text-ink-secondary mt-1">
                {isLeader
                  ? "Manage your projects, review team submissions, and track progress."
                  : "Jump into your active workspaces or request access to a new project."}
              </p>
            </div>

            {isLeader && (
              <Link href="/createproject" className="pn-btn-primary shrink-0">
                <Plus className="w-4 h-4" />
                Create project
              </Link>
            )}
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="pn-card p-5">
              <div className="flex items-center justify-between text-ink-muted mb-2">
                <span className="text-xs font-medium uppercase tracking-wider">
                  Projects
                </span>
                <Layers className="w-4 h-4" />
              </div>
              <p className="text-2xl font-bold text-ink-primary font-display">
                {aggregateStats.projects}
              </p>
            </div>
            <div className="pn-card p-5">
              <div className="flex items-center justify-between text-ink-muted mb-2">
                <span className="text-xs font-medium uppercase tracking-wider">
                  Total Tasks
                </span>
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <p className="text-2xl font-bold text-ink-primary font-display">
                {aggregateStats.totalTasks}
              </p>
            </div>
            <div className="pn-card p-5">
              <div className="flex items-center justify-between text-ink-muted mb-2">
                <span className="text-xs font-medium uppercase tracking-wider">
                  In Review
                </span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-bold text-ink-primary font-display">
                {aggregateStats.inReviewTasks}
              </p>
            </div>
            <div className="pn-card p-5">
              <div className="flex items-center justify-between text-ink-muted mb-2">
                <span className="text-xs font-medium uppercase tracking-wider">
                  Completed
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-bold text-ink-primary font-display">
                {aggregateStats.completedTasks}
              </p>
            </div>
          </div>

          {/* Join project bar for members */}
          {!isLeader && (
            <div className="pn-card p-5">
              <form
                onSubmit={projectJoiningReq}
                className="flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <div className="flex items-center gap-2.5 text-sm font-medium text-ink-primary shrink-0">
                  <div className="h-9 w-9 rounded-xl bg-brand-soft text-brand flex items-center justify-center">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Join a project</p>
                    <p className="text-xs text-ink-muted font-normal">
                      Enter the 24-character ID shared by your leader
                    </p>
                  </div>
                </div>
                <div className="flex-1 flex flex-col sm:flex-row gap-2.5 sm:ml-auto sm:max-w-md">
                  <input
                    className="pn-input font-mono text-xs"
                    type="text"
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    placeholder="e.g. 661f2a9c4b8e120015a7d39c"
                    maxLength={24}
                  />
                  <button
                    type="submit"
                    disabled={joining || projectId.trim().length !== 24}
                    className="pn-btn-brand shrink-0"
                  >
                    {joining ? <Spinner size="xs" /> : "Send request"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink-primary">
              {isLeader ? "Your Projects" : "Enrolled Projects"}
              <span className="ml-2 text-xs font-medium text-ink-muted bg-surface-subtle px-2 py-0.5 rounded-full">
                {filteredProjects.length}
              </span>
            </h2>
            {activeProjects.length > 0 && (
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or tech…"
                  className="pn-input pl-9 py-2"
                />
              </div>
            )}
          </div>

          {/* Project Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="pn-card p-5 h-52 animate-pulse flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="h-5 w-2/3 bg-surface-subtle rounded" />
                    <div className="h-3.5 w-full bg-surface-subtle rounded" />
                    <div className="h-3.5 w-4/5 bg-surface-subtle rounded" />
                  </div>
                  <div className="h-2 w-full bg-surface-subtle rounded-full" />
                </div>
              ))}
            </div>
          ) : filteredProjects.length > 0 ? (
            <ProjectDetails projects={filteredProjects} />
          ) : activeProjects.length > 0 ? (
            <div className="pn-card p-12 text-center">
              <Search className="w-8 h-8 text-ink-faint mx-auto mb-3" />
              <h3 className="text-base font-semibold text-ink-primary">
                No matching projects
              </h3>
              <p className="text-sm text-ink-muted mt-1">
                Try clearing your search filter to see all {activeProjects.length} projects.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="pn-btn-secondary mt-4"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="pn-card p-12 text-center max-w-lg mx-auto">
              <div className="h-12 w-12 rounded-2xl bg-brand-soft text-brand flex items-center justify-center mx-auto mb-4">
                <FolderKanban className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-ink-primary">
                {isLeader ? "Create your first project" : "No projects yet"}
              </h3>
              <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">
                {isLeader
                  ? "Launch a workspace to invite collaborators, delegate tasks, and track progress in one place."
                  : "Ask your team leader for their 24-character project ID and enter it above to request access."}
              </p>
              {isLeader && (
                <Link href="/createproject" className="pn-btn-primary mt-5">
                  <Plus className="w-4 h-4" />
                  New project
                </Link>
              )}
            </div>
          )}
        </main>
      </div>
    );
  }

  // Public marketing landing page
  return (
    <div className="min-h-screen bg-surface-canvas text-ink-primary flex flex-col">
      <Head>
        <title>ProjectNest — Build projects together as a team</title>
        <meta
          name="description"
          content="Coordinate tasks, manage team access, chat in real time, and ship group projects faster with ProjectNest."
        />
      </Head>

      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-ink-primary leading-[1.08] tracking-tight">
                Build projects together without the chaos.
              </h1>
              <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                ProjectNest brings task assignments, review workflows, team
                approvals, real-time messaging, and meeting links into one calm,
                focused workspace for your team.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/register" className="pn-btn-primary px-6 py-3 text-sm">
                  Start for free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/dummyPage" className="pn-btn-secondary px-6 py-3 text-sm">
                  Try demo accounts
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Leader &amp; member roles
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Real-time Socket.IO chat
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-brand" />
                  Instant meeting rooms
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-white rounded-2xl border border-surface-border shadow-card-hover overflow-hidden">
                <div className="h-9 bg-surface-subtle border-b border-surface-border px-4 flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="ml-3 text-[11px] font-mono text-ink-muted">
                    projectnest.app/workspace
                  </span>
                </div>
                <div className="p-2 bg-white">
                  <img
                    src="/Hero.gif"
                    alt="ProjectNest team collaboration illustration"
                    className="w-full h-auto rounded-xl object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="bg-white border-y border-surface-border py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand mb-2">
                Core Features
              </p>
              <h2 className="text-3xl font-bold text-ink-primary">
                Everything a project team needs, nothing in the way
              </h2>
              <p className="text-ink-secondary mt-2 text-sm sm:text-base">
                Designed for student groups, hackathons, and engineering teams
                shipping together.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-6 rounded-2xl bg-surface-canvas border border-surface-border hover:border-surface-borderStrong transition-colors"
                  >
                    <div className="h-10 w-10 rounded-xl bg-white border border-surface-border flex items-center justify-center text-brand mb-4 shadow-xs">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-semibold text-base text-ink-primary">
                      {item.title}
                    </h3>
                    <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section
          id="workflow"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20"
        >
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand mb-2">
              How it works
            </p>
            <h2 className="text-3xl font-bold text-ink-primary">
              From idea to organized execution in three steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="pn-card p-6">
                <span className="font-mono text-xs font-semibold text-brand bg-brand-soft px-2.5 py-1 rounded-md">
                  STEP {item.step}
                </span>
                <h3 className="font-display font-semibold text-lg text-ink-primary mt-4">
                  {item.title}
                </h3>
                <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="rounded-3xl bg-ink-primary text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Ready to coordinate your next team project?
              </h2>
              <p className="text-slate-300 mt-2 text-sm sm:text-base">
                Create an account in seconds or explore the workspace immediately
                with our ready-made demo credentials.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/Login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-ink-primary font-medium text-sm px-5 py-3 hover:bg-slate-100 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/dummyPage"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 text-white border border-slate-700 font-medium text-sm px-5 py-3 hover:bg-slate-700 transition-colors"
              >
                View demo login
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-surface-border bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandMark size={26} />
          <p className="text-xs text-ink-muted">
            Built for streamlined teamwork, task tracking, and real-time collaboration.
          </p>
        </div>
      </footer>
    </div>
  );
}
