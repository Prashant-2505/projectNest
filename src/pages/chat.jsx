import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft } from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import ChatSection from "@/components/ChatSection";
import Avatar from "@/components/Avatar";
import { useAuth } from "../../context/Auth";
import { useProject } from "../../context/ProjectContext";

const Chat = () => {
  const router = useRouter();
  const [userAuth] = useAuth();
  const [projectContext] = useProject();

  const id = typeof router.query.id === "string" ? router.query.id : "";
  const chatId = typeof router.query.chatId === "string" ? router.query.chatId : "";
  const receiverId =
    typeof router.query.receiverId === "string" ? router.query.receiverId : "";

  const recipient = useMemo(() => {
    if (!receiverId || !Array.isArray(projectContext?.member)) return null;
    return (
      projectContext.member.find((m) => String(m._id) === String(receiverId)) || null
    );
  }, [receiverId, projectContext?.member]);

  return (
    <WorkspaceLayout title={recipient ? `Chat with ${recipient.name}` : "Chat"} projectId={id}>
      <div className="pn-card overflow-hidden flex flex-col h-[calc(100vh-8rem)] lg:h-[calc(100vh-4.5rem)] min-h-[480px]">
        {/* Chat Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-white border-b border-surface-border flex items-center gap-3">
          <Link
            href={id ? `/team?id=${id}` : "/"}
            className="p-2 -ml-2 rounded-xl text-ink-muted hover:text-ink-primary hover:bg-surface-subtle transition-colors"
            aria-label="Back to team"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <Avatar
            name={recipient?.name || "Teammate"}
            email={recipient?.email}
            src={recipient?.pic}
            size="sm"
          />
          <div className="min-w-0">
            <h1 className="font-semibold text-sm text-ink-primary truncate">
              {recipient?.name || "Team Conversation"}
            </h1>
            <p className="text-xs text-ink-muted truncate">
              {recipient?.email || "Direct message"}
            </p>
          </div>
        </div>

        {/* Feed & Input */}
        <div className="flex-1 min-h-0">
          <ChatSection
            mainUserId={userAuth?.user?.id}
            otherUserId={receiverId}
            chatId={chatId}
          />
        </div>
      </div>
    </WorkspaceLayout>
  );
};

export default Chat;
