"use client";

import { useState, type FormEvent } from "react";
import {
  Pencil,
  Archive,
  Plus,
  X,
  RotateCcw,
  Trash2,
} from "lucide-react";
import type { ReactNode } from "react";
import "../Styling/crud-table.css";

interface CrudTableRow extends Record<string, ReactNode> {
  id?: number | string;
}

type CrudActionMode = "default" | "archive";

interface CrudTableProps {
  title: string;
  columns?: { label: string; key: string }[];
  data?: CrudTableRow[];

  // Bepaalt welke actieknoppen worden getoond
  actionMode?: CrudActionMode;

  // Normale CRUD-acties
  onUpdate?: (item: CrudTableRow) => void;
  onArchive?: (item: CrudTableRow) => void;

  // Archiefacties
  onRestore?: (item: CrudTableRow) => void;
  onDelete?: (item: CrudTableRow) => void;

  onAdd?: (item: {
    name: string;
    email: string;
    password: string;
    role: string;
  }) => void;

  // Optionele navigatielinks
  navigationLinks?: {
    label: string;
    href: string;
  }[];
}

export default function CrudTable({
  title,
  columns = [],
  data = [],
  actionMode = "default",
  onUpdate,
  onArchive,
  onRestore,
  onDelete,
  onAdd,
  navigationLinks = [],
}: CrudTableProps) {
  const [archiveItem, setArchiveItem] = useState<CrudTableRow | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [tableData, setTableData] = useState(data);
  const [deleteItem, setDeleteItem] = useState<CrudTableRow | null>(null);
  const [editItem, setEditItem] = useState<CrudTableRow | null>(null);
  const [restoreItem, setRestoreItem] = useState<CrudTableRow | null>(null);

  const handleAddSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    onAdd?.({
      name: String(formData.get("name")),
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      role: String(formData.get("role")),
    });

    setIsAddOpen(false);
  };

  const handleUpdateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (editItem === null) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const updatedItem = { ...editItem };

    columns.forEach(({ key }) => {
      const currentValue = editItem[key];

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

    setTableData((currentData) =>
      currentData.map((item) => (item === editItem ? updatedItem : item))
    );
    onUpdate?.(updatedItem);
    setEditItem(null);
  };

  return (
    <div className="crud-container">

      {/* HEADER */}
      <div className="crud-header">
        <h1 className="crud-title">{title}</h1>

        {onAdd && (
          <button
            className="crud-add-top"
            onClick={() => setIsAddOpen(true)}
            title="Toevoegen"
            aria-label="Toevoegen"
          >
            <Plus size={24} />
          </button>
        )}
      </div>

      {/* OPTIONELE NAVIGATIELINKS */}
      {navigationLinks.length > 0 && (
        <nav className="crud-navigation">
          {navigationLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      )}

      {/* TABLE */}
      <div className="crud-table-wrapper">
        <table className="crud-table">
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={index}>{column.label}</th>
              ))}

              <th>Acties</th>
            </tr>
          </thead>

          <tbody>
            {tableData.map((item, index) => (
              <tr key={item.id ?? index}>
                {columns.map((column, colIndex) => (
                  <td key={colIndex}>
                    {item[column.key]}
                  </td>
                ))}

                <td className="crud-actions">

                  {/* NORMALE CRUD-ACTIES */}
                  {actionMode === "default" ? (
                    <>
                      <button
                        className="crud-update"
                        onClick={() => setEditItem(item)}
                        title="Bewerken"
                        aria-label="Bewerken"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="crud-archive"
                        onClick={() => setArchiveItem(item)}
                        title="Archiveren"
                        aria-label="Archiveren"
                      >
                        <Archive size={17} />
                      </button>
                    </>
                  ) : (

                    /* ARCHIEF-ACTIES */
                    <>
                      <button
                        className="crud-restore"
                        onClick={() => setRestoreItem(item)}
                        title="Terugzetten"
                        aria-label="Terugzetten"
                      >
                        <RotateCcw size={17} />
                      </button>

                      <button
                        className="crud-delete"
                        onClick={() => setDeleteItem(item)}
                        title="Verwijderen"
                        aria-label="Verwijderen"
                      >
                        <Trash2 size={17} />
                      </button>
                    </>
                  )}

                </td>
              </tr>
            ))}

            {tableData.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1}>
                  Geen gegevens gevonden.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ARCHIVE CONFIRMATION */}
      {archiveItem !== null && (
        <div
          className="archive-confirmation-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setArchiveItem(null);
            }
          }}
        >
          <section
            className="archive-confirmation"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="archive-confirmation-title"
            aria-describedby="archive-confirmation-description"
          >
            <header className="archive-confirmation-header archive-action-header">
              <h2 id="archive-confirmation-title">
                Archiveren
              </h2>
            </header>

            <div className="archive-confirmation-content">
              <p id="archive-confirmation-description">
                Weet je zeker dat je dit wilt archiveren?
              </p>

              <div className="archive-confirmation-actions">
                <button
                  type="button"
                  className="archive-confirmation-yes"
                  onClick={() => {
                    onArchive?.(archiveItem);
                    setArchiveItem(null);
                  }}
                >
                  Ja
                </button>

                <button
                  type="button"
                  className="archive-confirmation-no"
                  onClick={() => setArchiveItem(null)}
                >
                  Nee, terug
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {deleteItem !== null && (
        <div
          className="archive-confirmation-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDeleteItem(null);
            }
          }}
        >
          <section
            className="archive-confirmation"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-confirmation-title"
            aria-describedby="delete-confirmation-description"
          >
            <header className="archive-confirmation-header delete-confirmation-header">
              <h2 id="delete-confirmation-title">Verwijderen</h2>
            </header>

            <div className="archive-confirmation-content">
              <p id="delete-confirmation-description">
                Weet je zeker dat je dit item permanent wilt verwijderen? Deze
                actie kan niet ongedaan worden gemaakt.
              </p>

              <div className="archive-confirmation-actions">
                <button
                  type="button"
                  className="delete-confirmation-yes"
                  onClick={() => {
                    onDelete?.(deleteItem);
                    setTableData((currentData) =>
                      currentData.filter((item) => item !== deleteItem)
                    );
                    setDeleteItem(null);
                  }}
                >
                  Ja, verwijderen
                </button>

                <button
                  type="button"
                  className="delete-confirmation-cancel"
                  onClick={() => setDeleteItem(null)}
                >
                  Annuleren
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {restoreItem !== null && (
        <div
          className="archive-confirmation-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setRestoreItem(null);
            }
          }}
        >
          <section
            className="archive-confirmation"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="restore-confirmation-title"
            aria-describedby="restore-confirmation-description"
          >
            <header className="archive-confirmation-header">
              <h2 id="restore-confirmation-title">Terugzetten</h2>
            </header>

            <div className="archive-confirmation-content">
              <p id="restore-confirmation-description">
                Weet je zeker dat je dit item wilt terugzetten?
              </p>

              <div className="archive-confirmation-actions">
                <button
                  type="button"
                  className="archive-confirmation-yes"
                  onClick={() => {
                    onRestore?.(restoreItem);
                    setTableData((currentData) =>
                      currentData.filter((item) => item !== restoreItem)
                    );
                    setRestoreItem(null);
                  }}
                >
                  Ja, terugzetten
                </button>

                <button
                  type="button"
                  className="restore-confirmation-cancel"
                  onClick={() => setRestoreItem(null)}
                >
                  Annuleren
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {editItem !== null && (
        <div
          className="archive-confirmation-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditItem(null);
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
                onClick={() => setEditItem(null)}
                aria-label="Sluiten"
              >
                <X size={24} />
              </button>
            </header>

            <form
              className="archive-confirmation-content add-user-form"
              onSubmit={handleUpdateSubmit}
            >
              {columns
                .filter(({ key }) => {
                  const value = editItem[key];
                  return typeof value === "string" || typeof value === "number";
                })
                .map(({ key, label }) => {
                  const currentValue = editItem[key];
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
      )}

      {/* BOTTOM ADD BUTTON */}
      {onAdd && (
        <button
          className="crud-add crud-add-bottom"
          onClick={() => setIsAddOpen(true)}
          title="Toevoegen"
          aria-label="Toevoegen"
        >
          <Plus size={20} />
          Toevoegen
        </button>
      )}

      {/* ADD MODAL */}
      {isAddOpen && (
        <div
          className="archive-confirmation-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsAddOpen(false);
            }
          }}
        >
          <section
            className="archive-confirmation add-user-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-user-title"
          >
            <header className="archive-confirmation-header">
              <h2 id="add-user-title">
                Gebruiker toevoegen
              </h2>

              <button
                type="button"
                className="add-user-modal-close"
                onClick={() => setIsAddOpen(false)}
                aria-label="Sluiten"
              >
                <X size={24} />
              </button>
            </header>

            <form
              className="archive-confirmation-content add-user-form"
              onSubmit={handleAddSubmit}
            >
              <label>
                Naam gebruiker:
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                />
              </label>

              <label>
                Email:
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
              </label>

              <label>
                Wachtwoord:
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </label>

              <label>
                Rol:
                <select name="role" defaultValue="" required>
                  <option value="" disabled>
                    Kies een rol
                  </option>
                  <option value="Admin">Admin</option>
                  <option value="Beheerder">Beheerder</option>
                </select>
              </label>

              <button
                className="add-user-submit"
                type="submit"
              >
                Toevoegen
              </button>
            </form>
          </section>
        </div>
      )}

    </div>
  );
}
