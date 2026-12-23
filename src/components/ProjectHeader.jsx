import React, { useState } from "react";
import { Check, Copy, ExternalLink, Calendar } from "lucide-react";
import { useToast } from "@chakra-ui/react";
import { copyToClipboard, formatDate, safeExternalUrl } from "@/utils/helpers";
import Avatar from "./Avatar";

const ProjectHeader = ({
  projectId,
  projectName,
  projectLeaderName,
  projectLeaderEmail,
  projectLeaderPic,
  projectLink,
  createdAt,
}) => {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopyId = async () => {
    const ok = await copyToClipboard(projectId);
    if (ok) {
      setCopied(true);
      toast({
        description: "Project ID copied to clipboard",
        status: "success",
        duration: 2000,
      });
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const externalUrl = safeExternalUrl(projectLink);

  return (
    <div className="pn-card p-6 sm:p-7">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="pn-badge bg-brand-soft text-brand">
              Project Workspace
            </span>
            {createdAt && (
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                <Calendar className="w-3.5 h-3.5" />
                Started {formatDate(createdAt)}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink-primary tracking-tight break-words">
            {projectName || "Untitled Project"}
          </h1>
          {projectLeaderName && (
            <div className="flex items-center gap-2 pt-1">
              <Avatar
                name={projectLeaderName}
                email={projectLeaderEmail}
                src={projectLeaderPic}
                size="xs"
              />
              <span className="text-sm text-ink-secondary">
                Led by{" "}
                <span className="font-medium text-ink-primary">
                  {projectLeaderName}
                </span>
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {projectId && (
            <button
              type="button"
              onClick={handleCopyId}
              className="pn-btn-secondary font-mono text-xs"
              title="Copy Project ID to invite team members"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-ink-muted" />
              )}
              <span>ID: {projectId.slice(0, 8)}...</span>
            </button>
          )}
          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pn-btn-primary text-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Link
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectHeader;
