import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  ArrowLeft,
  LayoutDashboard,
  CheckSquare,
  Users,
  Video,
  User,
  MessageSquare,
} from "lucide-react";
import { useProject } from "../../context/ProjectContext";
import { useAuth } from "../../context/Auth";
import BrandMark from "./BrandMark";
import Avatar from "./Avatar";

const SideBar = ({
  projectId,
  setShowProject,
  setShowTeam,
  setShowTasks,
  setShowMeetRoom,
}) => {
  const router = useRouter();
  const [projectContext] = useProject();
  const [userAuth] = useAuth();

  const activeId = projectId || router.query?.id || projectContext?._id || "";
  const pathname = router.pathname;

  const navItems = [
    {
      key: "project",
      label: "Overview",
      href: activeId ? `/project?id=${activeId}` : "/",
      icon: LayoutDashboard,
      isActive: pathname === "/project",
      onClick: () => {
        if (setShowProject) setShowProject(true);
        else router.push(activeId ? `/project?id=${activeId}` : "/");
      },
    },
    {
      key: "tasks",
      label: "Tasks",
      href: activeId ? `/task?id=${activeId}` : "/",
      icon: CheckSquare,
      isActive: pathname === "/task",
      onClick: () => {
        if (setShowTasks) setShowTasks(true);
        else router.push(activeId ? `/task?id=${activeId}` : "/");
      },
    },
    {
      key: "team",
      label: "Team",
      href: activeId ? `/team?id=${activeId}` : "/",
      icon: Users,
      isActive: pathname === "/team" || pathname === "/chat",
      onClick: () => {
        if (setShowTeam) setShowTeam(true);
        else router.push(activeId ? `/team?id=${activeId}` : "/");
      },
    },
    {
      key: "meet",
      label: "Meetings",
      href: activeId ? `/meetRoom?id=${activeId}` : "/",
      icon: Video,
      isActive: pathname === "/meetRoom",
      onClick: () => {
        if (setShowMeetRoom) setShowMeetRoom(true);
        else router.push(activeId ? `/meetRoom?id=${activeId}` : "/");
      },
    },
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-surface-border flex-col">
        <div className="h-16 px-5 flex items-center border-b border-surface-border">
          <Link href="/" className="focus:outline-none">
            <BrandMark size={30} />
          </Link>
        </div>

        <div className="px-3 pt-4 pb-2">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-ink-muted hover:text-ink-primary hover:bg-surface-subtle transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Projects
          </Link>

          {projectContext?.name && (
            <div className="mt-3 px-3 py-2.5 rounded-xl bg-surface-canvas border border-surface-border">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                Active Workspace
              </p>
              <p className="text-sm font-semibold text-ink-primary truncate mt-0.5">
                {projectContext.name}
              </p>
            </div>
          )}
        </div>

        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  item.isActive
                    ? "bg-brand-soft text-brand shadow-xs"
                    : "text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    item.isActive ? "text-brand" : "text-ink-muted"
                  }`}
                />
                <span>{item.label}</span>
                {item.key === "team" && pathname === "/chat" && (
                  <MessageSquare className="w-3.5 h-3.5 ml-auto text-brand" />
                )}
              </Link>
            );
          })}

          <div className="pt-5">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
              Account
            </p>
            <Link
              href="/profile"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                pathname === "/profile"
                  ? "bg-brand-soft text-brand"
                  : "text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
              }`}
            >
              <User
                className={`w-[18px] h-[18px] shrink-0 ${
                  pathname === "/profile" ? "text-brand" : "text-ink-muted"
                }`}
              />
              <span>Profile</span>
            </Link>
          </div>
        </nav>

        {userAuth?.user && (
          <div className="p-3 border-t border-surface-border">
            <Link
              href="/profile"
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-subtle transition-colors"
            >
              <Avatar
                name={userAuth.user.name}
                email={userAuth.user.email}
                src={userAuth.user.pic}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-primary truncate">
                  {userAuth.user.name || "User"}
                </p>
                <p className="text-xs text-ink-muted truncate">
                  {userAuth.user.leader ? "Team Leader" : "Team Member"}
                </p>
              </div>
            </Link>
          </div>
        )}
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-surface-border h-14 px-4 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="font-display font-bold text-ink-primary truncate max-w-[180px]">
            {projectContext?.name || "ProjectNest"}
          </span>
        </Link>
        <Link href="/profile" className="shrink-0">
          <Avatar
            name={userAuth?.user?.name}
            email={userAuth?.user?.email}
            src={userAuth?.user?.pic}
            size="sm"
          />
        </Link>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-surface-border px-2 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors ${
                item.isActive
                  ? "text-brand bg-brand-soft"
                  : "text-ink-muted hover:text-ink-primary"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default SideBar;