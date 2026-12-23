import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import { Spinner, useToast } from "@chakra-ui/react";
import { ArrowLeft, Plus, X, Link2, FolderPlus } from "lucide-react";
import { useAuth } from "../../context/Auth";
import verifyAuth from "../../middleware/verifyAuth";
import Navbar from "@/components/Navbar";

const CreateProject = () => {
  const [userAuth, setUserAuth, authLoading] = useAuth();
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectTech, setProjectTech] = useState([]);
  const [tech, setTech] = useState("");
  const [projectLink, setProjectLink] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    const checkAccess = async () => {
      if (!userAuth?.user) {
        router.push("/Login");
        return;
      }
      if (!userAuth.user.leader) {
        router.push("/");
        return;
      }
      const isValid = await verifyAuth(userAuth.user);
      if (!isValid) {
        router.push("/Login");
      }
    };
    checkAccess();
  }, [authLoading, userAuth?.user?.id]);

  const handleAddTech = (e) => {
    if (e) e.preventDefault();
    const value = tech.trim();
    if (!value) return;
    if (projectTech.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setTech("");
      return;
    }
    setProjectTech((prev) => [...prev, value]);
    setTech("");
  };

  const handleRemoveTech = (index) => {
    setProjectTech((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projectName.trim() || !projectDescription.trim()) {
      toast({
        description: "Please provide both a project name and description.",
        status: "warning",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await axios.post("/api/project/createproject", {
        projectName: projectName.trim(),
        projectDescription: projectDescription.trim(),
        projectLink: projectLink.trim(),
        projectTech,
        projectLeader: userAuth?.user?.id,
      });

      if (data.success) {
        toast({
          title: "Project created!",
          description: `Workspace ID: ${data.newProject._id}`,
          status: "success",
          duration: 4500,
        });

        const existingProjects = Array.isArray(userAuth?.user?.projects)
          ? userAuth.user.projects
          : [];
        const updatedUser = {
          ...userAuth.user,
          projects: [...existingProjects, data.newProject._id],
        };
        setUserAuth({ user: updatedUser });
        localStorage.setItem("auth", JSON.stringify(updatedUser));

        router.push(`/project?id=${data.newProject._id}`);
      } else {
        toast({
          description: data.message || "Could not create project.",
          status: "error",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        description: "Something went wrong while creating the project.",
        status: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col">
      <Head>
        <title>New Project · ProjectNest</title>
      </Head>
      <Navbar />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to projects
        </Link>

        <div className="pn-card p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-ink-primary">
                Create a new project
              </h1>
              <p className="text-sm text-ink-muted mt-0.5">
                You&apos;ll receive a shareable Project ID to invite teammates right after creation.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateProject} className="space-y-5">
            <div>
              <label htmlFor="proj-name" className="pn-label">
                Project Name <span className="text-red-500">*</span>
              </label>
              <input
                id="proj-name"
                className="pn-input"
                type="text"
                placeholder="e.g. Campus Event Portal"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="proj-leader" className="pn-label">
                Project Leader
              </label>
              <input
                id="proj-leader"
                className="pn-input bg-surface-subtle text-ink-secondary cursor-not-allowed"
                type="text"
                value={userAuth?.user?.name || ""}
                readOnly
              />
            </div>

            <div>
              <label htmlFor="proj-desc" className="pn-label">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="proj-desc"
                className="pn-input min-h-[110px] resize-y"
                placeholder="Outline the goal, scope, and key deliverables for your team…"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="proj-tech" className="pn-label">
                Tech Stack / Tags
              </label>
              <div className="flex gap-2">
                <input
                  id="proj-tech"
                  className="pn-input"
                  type="text"
                  placeholder="e.g. Next.js, MongoDB (press Enter or Add)"
                  value={tech}
                  onChange={(e) => setTech(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTech();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddTech}
                  className="pn-btn-secondary shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
              {projectTech.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {projectTech.map((item, index) => (
                    <span
                      key={`${item}-${index}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium font-mono bg-brand-soft text-brand border border-brand-border px-2.5 py-1 rounded-lg"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() => handleRemoveTech(index)}
                        className="hover:text-red-600 transition-colors"
                        aria-label={`Remove ${item}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="proj-link" className="pn-label">
                Repository or Reference Link
              </label>
              <div className="relative">
                <Link2 className="w-4 h-4 text-ink-faint absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="proj-link"
                  className="pn-input pl-10"
                  type="text"
                  placeholder="https://github.com/your-team/repo"
                  value={projectLink}
                  onChange={(e) => setProjectLink(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-border">
              <Link href="/" className="pn-btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="pn-btn-primary px-6"
              >
                {submitting ? <Spinner size="sm" /> : "Create project"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreateProject;
