"use client";

import { useState } from "react";
import Modal, { ModalActions } from "./Modal";
import Button from "./Button";

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  message: string;
  confirmLabel?: string;
};

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = "Delete" }: Props) {
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setLoading(true);
    await onConfirm();
    setLoading(false);
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-neutral-600">{message}</p>
      <ModalActions>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" loading={loading} onClick={handleConfirm}>
          {confirmLabel}
        </Button>
      </ModalActions>
    </Modal>
  );
}
