import React from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Spinner,
} from "@chakra-ui/react";
import { AlertTriangle } from "lucide-react";

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm action",
  description = "Are you sure you want to proceed? This action cannot be undone.",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = true,
  loading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="sm">
      <ModalOverlay bg="blackAlpha.400" backdropFilter="blur(2px)" />
      <ModalContent mx={4}>
        <ModalHeader className="flex items-center gap-3 pb-2">
          <div
            className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
              destructive ? "bg-red-50 text-red-600" : "bg-brand-soft text-brand"
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <span className="text-lg font-semibold text-ink-primary">{title}</span>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody className="text-sm text-ink-secondary pt-1 pb-4">
          {description}
        </ModalBody>
        <ModalFooter className="flex items-center gap-2 pt-2 border-t border-surface-border">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="pn-btn-secondary flex-1"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`${destructive ? "pn-btn-danger" : "pn-btn-primary"} flex-1`}
          >
            {loading ? <Spinner size="xs" /> : confirmLabel}
          </button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
