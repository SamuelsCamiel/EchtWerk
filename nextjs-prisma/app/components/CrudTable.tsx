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
import { AddUserModal } from "./AddUserModal";
import { CrudConfirmationModal } from "./CrudConfirmationModal";
import { CrudEditModal } from "./CrudEditModal";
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

      {archiveItem !== null && (
        <CrudConfirmationModal
          variant="archive"
          onCancel={() => setArchiveItem(null)}
          onConfirm={() => {
            onArchive?.(archiveItem);
            setArchiveItem(null);
          }}
        />
      )}

      {deleteItem !== null && (
        <CrudConfirmationModal
          variant="delete"
          onCancel={() => setDeleteItem(null)}
          onConfirm={() => {
            onDelete?.(deleteItem);
            setTableData((currentData) =>
              currentData.filter((item) => item !== deleteItem)
            );
            setDeleteItem(null);
          }}
        />
      )}

      {restoreItem !== null && (
        <CrudConfirmationModal
          variant="restore"
          onCancel={() => setRestoreItem(null)}
          onConfirm={() => {
            onRestore?.(restoreItem);
            setTableData((currentData) =>
              currentData.filter((item) => item !== restoreItem)
            );
            setRestoreItem(null);
          }}
        />
      )}

      {editItem !== null && (
        <CrudEditModal
          item={editItem}
          columns={columns}
          onClose={() => setEditItem(null)}
          onSave={(updatedItem) => {
            setTableData((currentData) =>
              currentData.map((item) =>
                item === editItem ? updatedItem : item
              )
            );
            onUpdate?.(updatedItem);
            setEditItem(null);
          }}
        />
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

      {isAddOpen && (
        <AddUserModal
          onClose={() => setIsAddOpen(false)}
          onSubmit={(item) => {
            onAdd?.(item);
            setIsAddOpen(false);
          }}
        />
      )}

    </div>
  );
}
