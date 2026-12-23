import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Spinner,
  useToast,
} from "@chakra-ui/react";
import {
  Bell,
  Copy,
  Check,
  MessageSquare,
  Search,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import WorkspaceLayout from "@/components/WorkspaceLayout";
import CustomModal from "@/components/CustomModal";
import ConfirmModal from "@/components/ConfirmModal";
import Avatar from "@/components/Avatar";
import { useProject } from "../../context/ProjectContext";
import { useAuth } from "../../context/Auth";
import { useSocket } from "../../context/socket";
import verifyAuth from "../../middleware/verifyAuth";
import { copyToClipboard } from "@/utils/helpers";

const Team = () => {
  const socket = useSocket();
  const router = useRouter();
  const toast = useToast();
  const [projectContext, setProjectContext] = useProject();
  const [userAuth, , authLoading] = useAuth();

  const id = typeof router.query.id === "string" ? router.query.id : "";

  const inviteModal = useDisclosure();
  const removeModal = useDisclosure();
  const [requestsOpen, setRequestsOpen] = useState(false);

  const [members, setMembers] = useState([]);
  const [leaderId, setLeaderId] = useState(null);
  const [userReq, setUserReq] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [chatLoadingId, setChatLoadingId] = useState("");

  useEffect(() => {
    if (authLoading) return;
    const check = async () => {
      const valid = await verifyAuth(userAuth?.user);
      if (!valid) router.push("/Login");
    };
    check();
  }, [authLoading, userAuth?.user?.id]);

  const getTeam = async (projectId) => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/member/getMember?id=${projectId}`);
      if (data.success) {
        setMembers(data.members || []);
        setLeaderId(data.leaderId || null);
        setProjectContext((prev) => ({ ...(prev || {}), member: data.members || [] }));
      }
    } catch (error) {
      console.error("Failed to fetch members:", error);
      toast({ description: "Could not load team members", status: "error" });
    } finally {
      setLoading(false);
    }
  };

  const getJoinUserReq = async (projectId) => {
    try {
      const { data } = await axios.get(`/api/auth/confirmUserJoin?id=${projectId}`);
      if (data.success && Array.isArray(data.userRequests)) {
        setUserReq(data.userRequests);
      } else {
        setUserReq([]);
      }
    } catch (error) {
      console.error("Error fetching join requests:", error);
    }
  };

  useEffect(() => {
    if (!router.isReady || !id) return;
    getTeam(id);
    if (userAuth?.user?.leader) {
      getJoinUserReq(id);
    }
  }, [router.isReady, id, userAuth?.user?.leader]);

  useEffect(() => {
    if (!socket || !userAuth?.user?.id) return;
    socket.emit("join room", userAuth.user.id);

    const handleNewMember = () => {
      if (id && userAuth?.user?.leader) {
        getJoinUserReq(id);
        toast({
          title: "New join request",
          description: "A teammate requested to join this project.",
          status: "info",
        });
      }
    };

    socket.on("new member joined", handleNewMember);
    return () => {
      socket.off("new member joined", handleNewMember);
    };
  }, [socket, id, userAuth?.user?.id, userAuth?.user?.leader]);

  const updateModalData = (newData) => {
    setUserReq(newData);
    if (id) getTeam(id);
  };

  const handleCopyInvite = async () => {
    const ok = await copyToClipboard(id);
    if (ok) {
      setCopied(true);
      toast({ description: "Project ID copied", status: "success", duration: 1800 });
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const createChat = async (receiverId) => {
    setChatLoadingId(receiverId);
    try {
      const { data } = await axios.post("/api/chatRoom/chat", {
        chatName: userAuth?.user?.id,
        isGroupChat: false,
        users: [userAuth?.user?.id, receiverId],
      });
      if (data.success) {
        const chatId = data?.isChat?._id || data?.fullChat?._id;
        router.push(`/chat?chatId=${chatId}&receiverId=${receiverId}&id=${id}`);
      }
    } catch (error) {
      console.error("Error creating chat:", error);
      toast({ description: "Unable to open chat right now", status: "error" });
    } finally {
      setChatLoadingId("");
    }
  };

  const confirmRemoveMember = async () => {
    if (!memberToRemove) return;
    setRemoving(true);
    try {
      const { data } = await axios.delete(
        `/api/member/removeMember?projectId=${id}&memberId=${memberToRemove._id}`
      );
      if (data.success) {
        setMembers((prev) => prev.filter((m) => m._id !== memberToRemove._id));
        setProjectContext((prev) => ({
          ...(prev || {}),
          member: (prev?.member || []).filter((m) => m._id !== memberToRemove._id),
        }));
        toast({
          description: `${memberToRemove.name} removed from project`,
          status: "success",
        });
        removeModal.onClose();
        setMemberToRemove(null);
      } else {
        toast({ description: data.message || "Could not remove member", status: "error" });
      }
    } catch (error) {
      console.error(error);
      toast({ description: "Failed to remove member", status: "error" });
    } finally {
      setRemoving(false);
    }
  };

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = members.length > 0 ? members : projectContext?.member || [];
    if (!q) return list;
    return list.filter(
      (person) =>
        person?.name?.toLowerCase().includes(q) ||
        person?.email?.toLowerCase().includes(q)
    );
  }, [members, projectContext?.member, searchQuery]);

  const isLeader = Boolean(userAuth?.user?.leader);

  return (
    <WorkspaceLayout title="Team" projectId={id}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink-primary">
              Team Directory
            </h1>
            <p className="text-sm text-ink-secondary mt-1">
              Collaborate with members, message teammates directly, and manage workspace access.
            </p>
          </div>

          {isLeader && (
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setRequestsOpen(true)}
                className="pn-btn-secondary relative"
              >
                <Bell className="w-4 h-4" />
                Requests
                {userReq.length > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand text-white text-[11px] font-semibold">
                    {userReq.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={inviteModal.onOpen}
                className="pn-btn-primary"
              >
                <UserPlus className="w-4 h-4" />
                Invite member
              </button>
            </div>
          )}
        </div>

        {/* Search toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">
            {filteredMembers.length}{" "}
            {filteredMembers.length === 1 ? "member" : "members"} in this workspace
          </p>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search members…"
              className="pn-input pl-9 py-2"
            />
          </div>
        </div>

        {/* Members Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="pn-card p-5 h-24 animate-pulse" />
            ))}
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="pn-card p-12 text-center">
            <Users className="w-8 h-8 text-ink-faint mx-auto mb-3" />
            <h3 className="text-base font-semibold text-ink-primary">
              No teammates found
            </h3>
            <p className="text-sm text-ink-muted mt-1">
              {searchQuery
                ? "No member matched your search query."
                : "Share your Project ID to invite teammates into this workspace."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMembers.map((person) => {
              const isSelf = String(person._id) === String(userAuth?.user?.id);
              const isPersonLeader = leaderId && String(person._id) === String(leaderId);

              return (
                <div
                  key={person._id}
                  className="pn-card p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar
                      name={person.name}
                      email={person.email}
                      src={person.pic}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm text-ink-primary truncate">
                          {person.name}
                          {isSelf && (
                            <span className="ml-1.5 text-xs font-normal text-ink-muted">
                              (You)
                            </span>
                          )}
                        </p>
                        <span
                          className={`pn-badge text-[10px] py-0.5 px-2 ${
                            isPersonLeader
                              ? "bg-brand-soft text-brand"
                              : "bg-surface-subtle text-ink-secondary"
                          }`}
                        >
                          {isPersonLeader ? "Leader" : "Member"}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted truncate mt-0.5">
                        {person.email}
                      </p>
                    </div>
                  </div>

                  {!isSelf && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => createChat(person._id)}
                        disabled={chatLoadingId === person._id}
                        className="pn-btn-secondary px-3 py-1.5 text-xs"
                        title={`Message ${person.name}`}
                      >
                        {chatLoadingId === person._id ? (
                          <Spinner size="xs" />
                        ) : (
                          <>
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Message</span>
                          </>
                        )}
                      </button>
                      {isLeader && !isPersonLeader && (
                        <button
                          type="button"
                          onClick={() => {
                            setMemberToRemove(person);
                            removeModal.onOpen();
                          }}
                          className="p-2 rounded-xl text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                          title={`Remove ${person.name}`}
                          aria-label={`Remove ${person.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Invite modal */}
      <Modal isOpen={inviteModal.isOpen} onClose={inviteModal.onClose} isCentered>
        <ModalOverlay bg="blackAlpha.400" backdropFilter="blur(2px)" />
        <ModalContent mx={4}>
          <ModalHeader className="text-lg font-semibold text-ink-primary pb-2">
            Invite team members
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody className="space-y-4 py-3">
            <p className="text-sm text-ink-secondary leading-relaxed">
              Share this unique Project ID with your teammates. They can enter it
              on their dashboard to send a join request, which you can approve in
              the <span className="font-semibold text-ink-primary">Requests</span>{" "}
              panel.
            </p>
            <div className="flex items-center gap-2 p-3 rounded-xl bg-surface-canvas border border-surface-border">
              <code className="font-mono text-xs text-ink-primary flex-1 truncate">
                {id}
              </code>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="pn-btn-brand px-3 py-1.5 text-xs shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy ID"}
              </button>
            </div>
          </ModalBody>
          <ModalFooter className="border-t border-surface-border pt-3">
            <button type="button" onClick={inviteModal.onClose} className="pn-btn-secondary">
              Done
            </button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Pending requests modal */}
      <CustomModal
        isOpen={requestsOpen}
        onClose={() => setRequestsOpen(false)}
        modalTitle="Pending Join Requests"
        modalData={userReq}
        updateModalData={updateModalData}
      />

      {/* Confirm remove member modal */}
      <ConfirmModal
        isOpen={removeModal.isOpen}
        onClose={() => {
          removeModal.onClose();
          setMemberToRemove(null);
        }}
        onConfirm={confirmRemoveMember}
        loading={removing}
        title="Remove team member?"
        description={`Are you sure you want to remove ${memberToRemove?.name || "this member"} from the project?`}
        confirmLabel="Remove"
      />
    </WorkspaceLayout>
  );
};

export default Team;
