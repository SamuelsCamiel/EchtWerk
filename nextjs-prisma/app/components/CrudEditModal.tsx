"use client";

import type { FormEvent, ReactNode } from "react";
import { X } from "lucide-react";

interface EditableRow extends Record<string, ReactNode> {
  id?: number | string;
}

interface CrudEditModalProps {
  item: EditableRow;
  columns: { label: string; key: string }[];
  onClose: () => void;
  onSave: (item: EditableRow) => void;
}

export function CrudEditModal({
  item,
  columns,
  onClose,
  onSave,
}: CrudEditModalProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const updatedItem = { ...item };

    columns.forEach(({ key }) => {
      const currentValue = item[key];

      if (typeof currentValue !== "string" && typeof currentValue !== "number") {
        return;
      }

      const nextValue = String(formData.get(key) ?? "");
      const isPasswordField = /password|wachtwoord/i.test(key);

      if (isPasswordField && nextValue === "") {
        return;
      }

      updatedItem[key] = nextValue;
    });

    onSave(updatedItem);
  };

  return (
    <div
      className="archive-confirmation-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="archive-confirmation add-user-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-item-title"
      >
        <header className="archive-confirmation-header">
          <h2 id="edit-item-title">Gegevens bewerken</h2>

          <button
            type="button"
            className="add-user-modal-close"
            onClick={onClose}
            aria-label="Sluiten"
          >
            <X size={24} />
          </button>
        </header>

        <form
          className="archive-confirmation-content add-user-form"
          onSubmit={handleSubmit}
        >
          {columns
            .filter(({ key }) => {
              const value = item[key];
              return typeof value === "string" || typeof value === "number";
            })
            .map(({ key, label }) => {
              const currentValue = item[key];
              const isPasswordField = /password|wachtwoord/i.test(key);
              const inputType = /email/i.test(key)
                ? "email"
                : isPasswordField
                  ? "password"
                  : "text";

              return (
                <label key={key}>
                  {label}:
                  <input
                    name={key}
                    type={inputType}
                    defaultValue={isPasswordField ? "" : String(currentValue)}
                    placeholder={
                      isPasswordField
                        ? "Laat leeg om het wachtwoord te behouden"
                        : undefined
                    }
                    autoComplete={
                      isPasswordField ? "new-password" : undefined
                    }
                    required={!isPasswordField}
                  />
                </label>
              );
            })}

          <button className="add-user-submit" type="submit">
            Opslaan
          </button>
        </form>
      </section>
    </div>
  );
}
