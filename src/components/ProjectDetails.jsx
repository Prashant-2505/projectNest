import React, { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/router";
import {
  ArrowUpRight,
  Check,
  Copy,
  Users,
  CheckSquare,
  Calendar,
} from "lucide-react";
import { useToast } from "@chakra-ui/react";
import { copyToClipboard, formatDate, getTaskStats } from "@/utils/helpers";

const ProjectCard = ({ project, index }) => {
  const router = useRouter();
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const memberCount = Array.isArray(project?.member) ? project.member.length : 0;
  const stats = getTaskStats(project?.task);
  const techList = Array.isArray(project?.tech) ? project.tech.filter(Boolean) : [];

  const handleCopyId = async (e) => {
    e.stopPropagation();
    const ok = await copyToClipboard(project._id);
    if (ok) {
      setCopied(true);
      toast({
        description: "Project ID copied",
        status: "success",
        duration: 1800,
      });
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.24) }}
      onClick={() => router.push(`/project?id=${project._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(`/project?id=${project._id}`);
        }
      }}
      className="pn-card-interactive group p-5 flex flex-col justify-between gap-4 cursor-pointer text-left h-full"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-base text-ink-primary group-hover:text-brand transition-colors truncate">
              {project.name}
            </h3>
            {project.leader?.name && (
              <p className="text-xs text-ink-muted mt-0.5 truncate">
                Led by {project.leader.name}
              </p>
            )}
          </div>
          <span className="h-8 w-8 rounded-lg bg-surface-subtle group-hover:bg-brand-soft flex items-center justify-center text-ink-muted group-hover:text-brand transition-colors shrink-0">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>

        {project.description && (
          <p className="text-sm text-ink-secondary line-clamp-2 leading-relaxed">
            {project.description}
          </p>
        )}

        {techList.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {techList.slice(0, 4).map((tech, i) => (
              <span
                key={`${tech}-${i}`}
                className="text-[11px] font-medium font-mono px-2 py-0.5 rounded-md bg-surface-subtle text-ink-secondary border border-surface-border"
              >
                {tech}
              </span>
            ))}
            {techList.length > 4 && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-surface-subtle text-ink-muted">
                +{techList.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="space-y-3 pt-2 border-t border-surface-border">
        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink-muted font-medium">Progress</span>
            <span className="font-semibold text-ink-primary">{stats.progress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                stats.progress === 100 ? "bg-emerald-500" : "bg-brand"
              }`}
              style={{ width: `${stats.progress}%` }}
            />
          </div>
        </div>

        {/* Footer metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1" title="Tasks">
              <CheckSquare className="w-3.5 h-3.5" />
              {stats.completed}/{stats.total}
            </span>
            <span className="inline-flex items-center gap-1" title="Members">
              <Users className="w-3.5 h-3.5" />
              {memberCount + (project.leader ? 1 : 0)}
            </span>
            {project.createdAt && (
              <span className="hidden sm:inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(project.createdAt)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyId}
            title="Copy Project ID"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-surface-subtle text-ink-muted hover:text-ink-primary font-mono text-[11px] transition-colors"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-600" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>ID</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const ProjectDetails = ({ projects = [] }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 w-full">
      {projects.map((project, index) => (
        <ProjectCard key={project._id} project={project} index={index} />
      ))}
    </div>
  );
};

export default ProjectDetails;
