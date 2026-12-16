"use client";

import { useId } from "react";

type ConfirmationVariant = "archive" | "delete" | "restore";

interface CrudConfirmationModalProps {
  variant: ConfirmationVariant;
  onConfirm: () => void;
  onCancel: () => void;
  disabled?: boolean;
  error?: string | null;
}

const confirmationContent: Record<
  ConfirmationVariant,
  { title: string; description: string; confirmLabel: string; cancelLabel: string }
> = {
  archive: {
    title: "Archiveren",
    description: "Weet je zeker dat je dit wilt archiveren?",
    confirmLabel: "Ja",
    cancelLabel: "Nee, terug",
  },
  delete: {
    title: "Verwijderen",
    description:
      "Weet je zeker dat je dit item permanent wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt.",
    confirmLabel: "Ja, verwijderen",
    cancelLabel: "Annuleren",
  },
  restore: {
    title: "Terugzetten",
    description: "Weet je zeker dat je dit item wilt terugzetten?",
    confirmLabel: "Ja, terugzetten",
    cancelLabel: "Annuleren",
  },
};

export function CrudConfirmationModal({
  variant,
  onConfirm,
  onCancel,
  disabled = false,
  error,
}: CrudConfirmationModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const content = confirmationContent[variant];
  const headerVariantClass =
    variant === "archive"
      ? "archive-action-header"
      : variant === "delete"
        ? "delete-confirmation-header"
        : "";
  const confirmButtonClass =
    variant === "delete"
      ? "delete-confirmation-yes"
      : "archive-confirmation-yes";
  const cancelButtonClass =
    variant === "archive"
      ? "archive-confirmation-no"
      : variant === "delete"
        ? "delete-confirmation-cancel"
        : "restore-confirmation-cancel";

  return (
    <div
      className="archive-confirmation-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <section
        className="archive-confirmation"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <header
          className={`archive-confirmation-header ${headerVariantClass}`}
        >
          <h2 id={titleId}>{content.title}</h2>
        </header>

        <div className="archive-confirmation-content">
          <p id={descriptionId}>{content.description}</p>
          {error && (
            <p className="crud-error" role="alert">
              {error}
            </p>
          )}

          <div className="archive-confirmation-actions">
            <button
              type="button"
              className={confirmButtonClass}
              onClick={onConfirm}
              disabled={disabled}
            >
              {content.confirmLabel}
            </button>

            <button
              type="button"
              className={cancelButtonClass}
              onClick={onCancel}
              disabled={disabled}
            >
              {content.cancelLabel}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
