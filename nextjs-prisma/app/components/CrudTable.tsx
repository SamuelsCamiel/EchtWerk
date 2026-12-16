"use client";

import { useState } from "react";
import {
  Pencil,
  Archive,
  Plus,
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

  showAddButtons?: boolean;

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
  showAddButtons = false,
  navigationLinks = [],
}: CrudTableProps) {
  const [archiveItem, setArchiveItem] = useState<CrudTableRow | null>(null);

  return (
    <div className="crud-container">

      {/* HEADER */}
      <div className="crud-header">
        <h1 className="crud-title">{title}</h1>

        {showAddButtons && (
          <button
            type="button"
            className="crud-add-top"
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
            {data.map((item, index) => (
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
                        onClick={() => onUpdate?.(item)}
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
                        onClick={() => onRestore?.(item)}
                        title="Terugzetten"
                        aria-label="Terugzetten"
                      >
                        <RotateCcw size={17} />
                      </button>

                      <button
                        className="crud-delete"
                        onClick={() => onDelete?.(item)}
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

            {data.length === 0 && (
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
            <header className="archive-confirmation-header">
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

      {showAddButtons && (
        <button
          type="button"
          className="crud-add crud-add-bottom"
          title="Toevoegen"
          aria-label="Toevoegen"
        >
          <Plus size={20} />
          Toevoegen
        </button>
      )}

    </div>
  );
}
