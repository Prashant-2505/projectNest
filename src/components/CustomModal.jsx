import React, { useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Spinner,
  useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { UserCheck, UserX, Inbox } from "lucide-react";
import Avatar from "./Avatar";

const CustomModal = ({ isOpen, onClose, modalTitle, modalData = [], updateModalData }) => {
  const toast = useToast();
  const [busyId, setBusyId] = useState("");

  const addUserToProject = async (user) => {
    setBusyId(user._id);
    try {
      const { data } = await axios.put("/api/member/addMember", {
        userMail: user.email,
        projectId: user.projectId,
      });
      if (data.success) {
        const updatedData = modalData.filter((item) => item._id !== user._id);
        updateModalData(updatedData);
        toast({
          description: data.message || `${user.name} added to the project`,
          status: "success",
        });
      } else {
        toast({
          title: "Could not add member",
          description: data?.message,
          status: "error",
        });
      }
    } catch (error) {
      console.error("Error approving member:", error);
      toast({ description: "Failed to approve request", status: "error" });
    } finally {
      setBusyId("");
    }
  };

  const declineRequest = async (user) => {
    setBusyId(user._id);
    try {
      const { data } = await axios.delete(
        `/api/auth/rejectJoinRequest?requestId=${user._id}`
      );
      if (data.success) {
        const updatedData = modalData.filter((item) => item._id !== user._id);
        updateModalData(updatedData);
        toast({
          description: "Join request declined",
          status: "info",
        });
      }
    } catch (error) {
      console.error("Error declining request:", error);
      toast({ description: "Failed to decline request", status: "error" });
    } finally {
      setBusyId("");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay bg="blackAlpha.400" backdropFilter="blur(2px)" />
      <ModalContent mx={4}>
        <ModalHeader className="text-lg font-semibold text-ink-primary capitalize pb-2">
          {modalTitle || "Join Requests"}
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody className="py-3 space-y-3">
          {modalData.length === 0 ? (
            <div className="py-10 text-center">
              <Inbox className="w-8 h-8 text-ink-faint mx-auto mb-2" />
              <p className="text-sm font-medium text-ink-primary">All caught up</p>
              <p className="text-xs text-ink-muted mt-1">
                No pending join requests right now.
              </p>
            </div>
          ) : (
            modalData.map((user) => {
              const isBusy = busyId === user._id;
              return (
                <div
                  key={user._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-canvas border border-surface-border"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={user.name} email={user.email} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-primary truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-ink-muted truncate">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => declineRequest(user)}
                      className="pn-btn-secondary px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 hover:border-red-200"
                    >
                      <UserX className="w-3.5 h-3.5" />
                      Decline
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => addUserToProject(user)}
                      className="pn-btn-brand px-3 py-1.5 text-xs"
                    >
                      {isBusy ? (
                        <Spinner size="xs" />
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          Approve
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </ModalBody>
        <ModalFooter className="border-t border-surface-border pt-3">
          <button type="button" onClick={onClose} className="pn-btn-secondary">
            Close
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default CustomModal;
