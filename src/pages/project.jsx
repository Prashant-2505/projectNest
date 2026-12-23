import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import { Spinner, useDisclosure, useToast } from "@chakra-ui/react";
import {
  CheckSquare,
  Users,
  Video,
  Trash2,
  ArrowRight,
  Clock,
  CheckCircle2,
  CircleDot,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import ProjectHeader from "@/components/ProjectHeader";
import ConfirmModal from "@/components/ConfirmModal";
import Avatar from "@/components/Avatar";
import { useProject } from "../../context/ProjectContext";
import { useAuth } from "../../context/Auth";
import {
  copyToClipboard,
  getTaskStats,
  getTaskStatus,
  safeExternalUrl,
} from "@/utils/helpers";

const STATUS_META = {
  in_progress: {
    label: "In Progress",
    className: "bg-sky-50 text-sky-700 border border-sky-200",
  },
  review: {
    label: "In Review",
    className: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
};

const Project = () => {
  const [, setProjectContext] = useProject();
  const [userAuth] = useAuth();
  const router = useRouter();
  const id = typeof router.query.id === "string" ? router.query.id : "";

  const toast = useToast();
  const deleteModal = useDisclosure();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const handleProject = async (projectId) => {
    try {
      setLoading(true);
      setNotFound(false);

      const response = await fetch("/api/project/verifyProject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });

      const data = await response.json();
      if (data.success && data.existingProject) {
        setProject(data.existingProject);
        localStorage.setItem("project", JSON.stringify(data.existingProject));
        setProjectContext(data.existingProject);
      } else {
        setNotFound(true);
      }
    } catch (error) {
      console.error(error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!router.isReady) return;
    if (!id) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    handleProject(id);
  }, [router.isReady, id]);

  const deleteProject = async () => {
    setDeleting(true);
    try {
      const { data } = await axios.delete(
        `/api/project/deleteProject?projectId=${id}`
      );
      if (data.success) {
        localStorage.removeItem("project");
        setProjectContext(null);
        toast({
          title: "Project deleted",
          description: "The workspace and its tasks have been removed.",
          status: "success",
        });
        deleteModal.onClose();
        router.push("/");
      } else {
        toast({
          description: data.message || "Failed to delete project",
          status: "error",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        description: "Unable to delete project right now.",
        status: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyFullId = async () => {
    const ok = await copyToClipboard(id);
    if (ok) {
      setCopiedId(true);
      toast({ description: "Full project ID copied", status: "success", duration: 1800 });
      setTimeout(() => setCopiedId(false), 1600);
    }
  };

  const stats = getTaskStats(project?.task);
  const memberCount =
    (Array.isArray(project?.member) ? project.member.length : 0) +
    (project?.leader ? 1 : 0);
  const techList = Array.isArray(project?.tech) ? project.tech.filter(Boolean) : [];
  const recentTasks = Array.isArray(project?.task) ? project.task.slice(0, 5) : [];
  const externalUrl = safeExternalUrl(project?.link);

  const isProjectLeader =
    Boolean(userAuth?.user?.leader) &&
    (!project?.leader?._id || String(project.leader._id) === String(userAuth?.user?.id));

  return (
    <WorkspaceLayout title={project?.name || "Project Overview"} projectId={id}>
      {loading ? (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" thickness="3px" color="blue.600" emptyColor="gray.200" />
          <p className="text-sm text-ink-muted">Loading workspace…</p>
        </div>
      ) : notFound || !project ? (
        <div className="pn-card p-12 text-center max-w-md mx-auto mt-10">
          <h1 className="text-xl font-bold text-ink-primary">Project not found</h1>
          <p className="text-sm text-ink-muted mt-2">
            This workspace may have been deleted or the link is invalid.
          </p>
          <Link href="/" className="pn-btn-primary mt-5">
            Back to Projects
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <ProjectHeader
            projectId={id}
            projectName={project.name}
            projectLeaderName={project.leader?.name}
            projectLeaderEmail={project.leader?.email}
            projectLeaderPic={project.leader?.pic}
            projectLink={project.link}
            createdAt={project.createdAt}
          />

          {/* KPI stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="pn-card p-5">
              <div className="flex items-center justify-between text-ink-muted mb-2">
                <span className="text-xs font-medium uppercase tracking-wider">
                  Completion
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-bold font-display text-ink-primary">
                {stats.progress}%
              </p>
              <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden mt-3">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    stats.progress === 100 ? "bg-emerald-500" : "bg-brand"
                  }`}
                  style={{ width: `${stats.progress}%` }}
                />
              </div>
            </div>

            <div className="pn-card p-5">
              <div className="flex items-center justify-between text-ink-muted mb-2">
                <span className="text-xs font-medium uppercase tracking-wider">
                  Active Tasks
                </span>
                <CircleDot className="w-4 h-4 text-sky-500" />
              </div>
              <p className="text-2xl font-bold font-display text-ink-primary">
                {stats.inProgress}
              </p>
              <p className="text-xs text-ink-muted mt-1">{stats.total} total tasks</p>
            </div>

            <div className="pn-card p-5">
              <div className="flex items-center justify-between text-ink-muted mb-2">
                <span className="text-xs font-medium uppercase tracking-wider">
                  Pending Review
                </span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-bold font-display text-ink-primary">
                {stats.review}
              </p>
              <p className="text-xs text-ink-muted mt-1">
                {stats.completed} approved
              </p>
            </div>

            <div className="pn-card p-5">
              <div className="flex items-center justify-between text-ink-muted mb-2">
                <span className="text-xs font-medium uppercase tracking-wider">
                  Team Members
                </span>
                <Users className="w-4 h-4 text-brand" />
              </div>
              <p className="text-2xl font-bold font-display text-ink-primary">
                {memberCount}
              </p>
              <p className="text-xs text-ink-muted mt-1">Including leader</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Details */}
            <div className="lg:col-span-2 space-y-6">
              <section className="pn-card p-6 space-y-4">
                <h2 className="text-base font-semibold text-ink-primary">
                  Project Brief
                </h2>
                <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>

                {techList.length > 0 && (
                  <div className="pt-3 border-t border-surface-border">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2.5">
                      Technology Stack
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {techList.map((tech, index) => (
                        <span
                          key={`${tech}-${index}`}
                          className="text-xs font-mono font-medium px-2.5 py-1 rounded-lg bg-surface-subtle text-ink-primary border border-surface-border"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {externalUrl && (
                  <div className="pt-3 border-t border-surface-border">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                      Reference Link
                    </h3>
                    <a
                      href={externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline break-all"
                    >
                      {externalUrl}
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                )}
              </section>

              {/* Recent tasks preview */}
              <section className="pn-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-ink-primary">
                    Recent Tasks
                  </h2>
                  <Link
                    href={`/task?id=${id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover"
                  >
                    View all tasks
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {recentTasks.length > 0 ? (
                  <div className="divide-y divide-surface-border">
                    {recentTasks.map((task) => {
                      const status = getTaskStatus(task);
                      const badge = STATUS_META[status];
                      return (
                        <Link
                          key={task._id}
                          href={`/task?id=${id}`}
                          className="py-3 flex items-center justify-between gap-4 hover:bg-surface-canvas/70 -mx-2 px-2 rounded-xl transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink-primary truncate">
                              {task.name}
                            </p>
                            <p className="text-xs text-ink-muted truncate mt-0.5">
                              {task.assignedMember?.name
                                ? `Assigned to ${task.assignedMember.name}`
                                : "Unassigned"}
                              {task.deadLine ? ` · Due ${task.deadLine}` : ""}
                            </p>
                          </div>
                          <span className={`pn-badge shrink-0 ${badge.className}`}>
                            {badge.label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-surface-canvas rounded-xl border border-dashed border-surface-borderStrong">
                    <CheckSquare className="w-6 h-6 text-ink-faint mx-auto mb-2" />
                    <p className="text-sm text-ink-muted">
                      No tasks have been created yet.
                    </p>
                    <Link href={`/task?id=${id}`} className="pn-btn-secondary mt-3 text-xs">
                      Go to Tasks
                    </Link>
                  </div>
                )}
              </section>
            </div>

            {/* Right column */}
            <div className="space-y-6">
              {/* Quick navigation */}
              <section className="pn-card p-6 space-y-3">
                <h2 className="text-base font-semibold text-ink-primary">
                  Quick Actions
                </h2>
                <Link
                  href={`/task?id=${id}`}
                  className="flex items-center justify-between p-3 rounded-xl border border-surface-border hover:border-brand hover:bg-brand-soft/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <CheckSquare className="w-4 h-4 text-brand" />
                    <span className="text-sm font-medium text-ink-primary">
                      Manage Tasks
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-muted" />
                </Link>
                <Link
                  href={`/team?id=${id}`}
                  className="flex items-center justify-between p-3 rounded-xl border border-surface-border hover:border-brand hover:bg-brand-soft/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-brand" />
                    <span className="text-sm font-medium text-ink-primary">
                      Team &amp; Chat
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-muted" />
                </Link>
                <Link
                  href={`/meetRoom?id=${id}`}
                  className="flex items-center justify-between p-3 rounded-xl border border-surface-border hover:border-brand hover:bg-brand-soft/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Video className="w-4 h-4 text-brand" />
                    <span className="text-sm font-medium text-ink-primary">
                      Meeting Room
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-muted" />
                </Link>
              </section>

              {/* Invite ID box */}
              <section className="pn-card p-6 space-y-3">
                <h2 className="text-sm font-semibold text-ink-primary">
                  Invite Collaborators
                </h2>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Share this Project ID with teammates so they can send a join
                  request from their dashboard.
                </p>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-surface-canvas border border-surface-border">
                  <code className="font-mono text-[11px] text-ink-primary truncate flex-1">
                    {id}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyFullId}
                    className="p-1.5 rounded-lg hover:bg-white text-ink-muted hover:text-ink-primary transition-colors"
                    aria-label="Copy full project ID"
                  >
                    {copiedId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </section>

              {/* Team snapshot */}
              {Array.isArray(project.member) && project.member.length > 0 && (
                <section className="pn-card p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-ink-primary">
                      Members
                    </h2>
                    <Link
                      href={`/team?id=${id}`}
                      className="text-xs font-medium text-brand hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="space-y-2.5">
                    {project.member.slice(0, 4).map((m) => (
                      <div key={m._id} className="flex items-center gap-2.5">
                        <Avatar name={m.name} email={m.email} src={m.pic} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink-primary truncate">
                            {m.name}
                          </p>
                          <p className="text-xs text-ink-muted truncate">{m.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Danger zone */}
              {isProjectLeader && (
                <section className="rounded-2xl bg-red-50/60 border border-red-200 p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-red-900">
                    Danger Zone
                  </h2>
                  <p className="text-xs text-red-700 leading-relaxed">
                    Deleting this workspace permanently removes all associated
                    tasks and join requests.
                  </p>
                  <button
                    type="button"
                    onClick={deleteModal.onOpen}
                    className="pn-btn-danger w-full text-xs py-2.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete project
                  </button>
                </section>
              )}
            </div>
          </div>

          <ConfirmModal
            isOpen={deleteModal.isOpen}
            onClose={deleteModal.onClose}
            onConfirm={deleteProject}
            loading={deleting}
            title="Delete project?"
            description={`Are you sure you want to permanently delete "${project.name}" and all its tasks? This cannot be undone.`}
            confirmLabel="Delete project"
          />
        </div>
      )}
    </WorkspaceLayout>
  );
};

export default Project;
