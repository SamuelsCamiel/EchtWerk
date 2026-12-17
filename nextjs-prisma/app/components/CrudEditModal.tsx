"use client";

import type { FormEvent, ReactNode } from "react";
import { X } from "lucide-react";
import { CrudColorInput } from "./CrudColorInput";

interface EditableRow extends Record<string, ReactNode> {
  id?: number | string;
}

export interface CrudFormField {
  key: string;
  label: string;
  type?: "text" | "email" | "password" | "color" | "number" | "select";
  required?: boolean;
  displayKey?: string;
  options?: { label: string; value: string | number }[];
}

interface CrudEditModalProps {
  item: EditableRow;
  columns: { label: string; key: string }[];
  fields?: CrudFormField[];
  mode?: "create" | "update";
  error?: string | null;
  saving?: boolean;
  onClose: () => void;
  onSave: (item: EditableRow) => void;
}

export function CrudEditModal({
  item,
  columns,
  fields,
  mode = "update",
  error,
  saving = false,
  onClose,
  onSave,
}: CrudEditModalProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const updatedItem = { ...item };

    const editableFields: CrudFormField[] =
      fields ??
      columns.map(({ key, label }) => ({ key, label, type: "text" as const }));
    editableFields.forEach(({ key, type, displayKey, options }) => {
      const nextValue = String(formData.get(key) ?? "");
      const isPasswordField = type === "password" || /password|wachtwoord/i.test(key);

      if (isPasswordField && nextValue === "") {
        return;
      }

      updatedItem[key] = type === "number" ? Number(nextValue) : nextValue;
      if (displayKey) {
        updatedItem[displayKey] = options?.find(
          (option) => String(option.value) === nextValue,
        )?.label;
      }
    });

    onSave(updatedItem);
  };

  const editableFields: CrudFormField[] =
    fields ??
    columns.map(({ key, label }) => ({ key, label, type: "text" as const }));

  return (
    <div
      className="archive-confirmation-overlay"
      onMouseDown={(event) => {
        if (!saving && event.target === event.currentTarget) {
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
          <h2 id="edit-item-title">
            {mode === "create" ? "Gegevens toevoegen" : "Gegevens bewerken"}
          </h2>

          <button
            type="button"
            className="add-user-modal-close"
            onClick={onClose}
            aria-label="Sluiten"
            disabled={saving}
          >
            <X size={24} />
          </button>
        </header>

        <form
          className="archive-confirmation-content add-user-form"
          onSubmit={handleSubmit}
        >
          {error && (
            <p className="crud-error" role="alert">
              {error}
            </p>
          )}
          {editableFields.map(({ key, label, type = "text", required, options }) => {
              const currentValue = item[key];
              const isPasswordField = type === "password";
              const inputType = type === "select" ? undefined : type;
              const isRequired =
                required ?? (!isPasswordField || mode === "create");

              return (
                <label key={key}>
                  {label}:
                  {type === "color" ? (
                    <CrudColorInput
                      key={`${key}-${String(currentValue ?? "")}`}
                      name={key}
                      initialValue={
                        currentValue == null || String(currentValue) === ""
                          ? "#000000"
                          : String(currentValue)
                      }
                    />
                  ) : type === "select" ? (
                    <select
                      name={key}
                      defaultValue={currentValue == null ? "" : String(currentValue)}
                      required={isRequired}
                    >
                      <option value="" disabled>
                        Kies {label.toLowerCase()}
                      </option>
                      {options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name={key}
                      type={inputType}
                      defaultValue={
                        isPasswordField || currentValue == null
                          ? ""
                          : String(currentValue)
                      }
                      placeholder={
                        isPasswordField && mode === "update"
                          ? "Laat leeg om het wachtwoord te behouden"
                          : undefined
                      }
                      autoComplete={
                        isPasswordField ? "new-password" : undefined
                      }
                      required={isRequired}
                    />
                  )}
                </label>
              );
            })}

          <button className="add-user-submit" type="submit" disabled={saving}>
            {saving ? "Opslaan..." : "Opslaan"}
          </button>
        </form>
      </section>
    </div>
  );
}
