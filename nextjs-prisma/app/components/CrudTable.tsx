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
import { CrudConfirmationModal } from "./CrudConfirmationModal";
import {
  CrudEditModal,
  type CrudFormField,
  type LocationPickerFields,
} from "./CrudEditModal";
import { isHexColor } from "./CrudColorInput";
import "../Styling/crud-table.css";

interface CrudTableRow extends Record<string, ReactNode> {
  id?: number | string;
}

type CrudActionMode = "default" | "archive";

interface CrudTableProps {
  title: string;
  columns?: { label: string; key: string }[];
  data?: CrudTableRow[];
  apiEndpoint?: string;
  apiFieldMap?: Record<string, string>;
  containerClassName?: string;
  formFields?: CrudFormField[];
  locationPicker?: LocationPickerFields;

  // Bepaalt welke actieknoppen worden getoond
  actionMode?: CrudActionMode;

  // Normale CRUD-acties
  onUpdate?: (item: CrudTableRow) => void;
  onArchive?: (item: CrudTableRow) => void;

  // Archiefacties
  onRestore?: (item: CrudTableRow) => void;
  onDelete?: (item: CrudTableRow) => void;

  showAddButtons?: boolean;
  showDeleteButton?: boolean;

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
  apiEndpoint,
  apiFieldMap = {},
  containerClassName,
  formFields,
  locationPicker,
  actionMode = "default",
  onUpdate,
  onArchive,
  onRestore,
  onDelete,
  showAddButtons = false,
  showDeleteButton = true,
  navigationLinks = [],
}: CrudTableProps) {
  const [archiveItem, setArchiveItem] = useState<CrudTableRow | null>(null);
  const [tableData, setTableData] = useState(data);
  const [deleteItem, setDeleteItem] = useState<CrudTableRow | null>(null);
  const [editItem, setEditItem] = useState<CrudTableRow | null>(null);
  const [restoreItem, setRestoreItem] = useState<CrudTableRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editableFields =
    formFields ??
    columns.map(({ key, label }) => ({ key, label, type: "text" as const }));

  const sendRequest = async (
    method: "POST" | "PUT" | "DELETE",
    payload: Record<string, unknown>,
    uploads: Record<string, File[]> = {},
  ) => {
    if (!apiEndpoint) {
      throw new Error("Voor deze tabel is geen API-route ingesteld.");
    }

    const hasUploads = Object.values(uploads).some((files) => files.length > 0);
    let body: BodyInit;
    const headers: Record<string, string> = {};

    if (hasUploads) {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) =>
        formData.append(key, String(value)),
      );
      Object.entries(uploads).forEach(([key, files]) =>
        files.forEach((file) => formData.append(key, file, file.name)),
      );
      body = formData;
    } else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(payload);
    }

    const response = await fetch(apiEndpoint, { method, headers, body });
    const responseText = await response.text();
    let responseBody: unknown = null;
    let hasValidJson = false;
    if (responseText.trim()) {
      try {
        responseBody = JSON.parse(responseText);
        hasValidJson = true;
      } catch {
        hasValidJson = false;
      }
    }

    if (!response.ok) {
      const message =
        hasValidJson &&
        typeof responseBody === "object" &&
        responseBody !== null &&
        "error" in responseBody &&
        typeof responseBody.error === "string"
          ? responseBody.error
          : `De server kon de aanvraag niet verwerken (${response.status}). Controleer de serverlog voor details.`;
      throw new Error(message);
    }

    if (!hasValidJson) {
      throw new Error(
        `De server gaf geen geldige JSON-respons terug (${response.status}). Controleer de serverlog voor details.`,
      );
    }

    return responseBody;
  };

  const toApiPayload = (item: CrudTableRow) =>
    Object.fromEntries(
      editableFields.flatMap(({ key, type }) => {
        if (type === "file") {
          return [];
        }
        const value = item[key];
        if (
          value === undefined ||
          value === null ||
          (value === "" && key !== "address")
        ) {
          return [];
        }
        return [[apiFieldMap[key] ?? key, value]];
      }),
    );

  const withUploadLabels = (
    item: CrudTableRow,
    uploads: Record<string, File[]>,
  ): CrudTableRow => {
    const result = { ...item };
    const hoverImage = uploads.hoverImage?.[0];
    if (hoverImage) {
      result.hoverImage = hoverImage.name;
    } else if (result.hoverImage == null) {
      result.hoverImage = "—";
    }

    const newMediaNames = uploads.mediaFiles?.map(({ name }) => name) ?? [];
    if (newMediaNames.length > 0) {
      const previousNames =
        typeof result.mediaFiles === "string" && result.mediaFiles !== "—"
          ? result.mediaFiles
          : "";
      result.mediaFiles = [previousNames, ...newMediaNames]
        .filter(Boolean)
        .join(", ");
    } else if (result.mediaFiles == null) {
      result.mediaFiles = "—";
    }

    return result;
  };

  const handleCreate = async (
    item: CrudTableRow,
    uploads: Record<string, File[]> = {},
  ) => {
    setSaving(true);
    setError(null);
    try {
      const created = await sendRequest("POST", toApiPayload(item), uploads);
      const createdId =
        typeof created === "object" &&
        created !== null &&
        "id" in created &&
        (typeof created.id === "number" || typeof created.id === "string")
          ? created.id
          : undefined;
      if (createdId === undefined) {
        throw new Error("De API heeft geen ID teruggegeven voor het nieuwe item.");
      }
      setTableData((currentData) => [
        ...currentData,
        { ...withUploadLabels(item, uploads), id: createdId },
      ]);
      setCreating(false);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Toevoegen is mislukt.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (
    item: CrudTableRow,
    uploads: Record<string, File[]> = {},
  ) => {
    if (item.id === undefined) {
      setError("Dit item kan niet worden bijgewerkt omdat het geen ID heeft.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await sendRequest(
        "PUT",
        { Id: item.id, ...toApiPayload(item) },
        uploads,
      );
      const updatedItem = withUploadLabels(item, uploads);
      setTableData((currentData) =>
        currentData.map((currentItem) =>
          currentItem.id === item.id ? updatedItem : currentItem,
        ),
      );
      onUpdate?.(item);
      setEditItem(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Bijwerken is mislukt.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmation = async (
    item: CrudTableRow,
    action: "archive" | "restore" | "delete",
  ) => {
    if (item.id === undefined) {
      setError("Dit item kan niet worden aangepast omdat het geen ID heeft.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (action === "delete") {
        await sendRequest("DELETE", { Id: item.id });
      } else {
        await sendRequest("PUT", {
          Id: item.id,
          archivedAt: action === "archive" ? new Date().toISOString() : null,
        });
      }

      setTableData((currentData) =>
        currentData.filter((currentItem) => currentItem.id !== item.id),
      );
      if (action === "archive") {
        onArchive?.(item);
        setArchiveItem(null);
      } else if (action === "restore") {
        onRestore?.(item);
        setRestoreItem(null);
      } else {
        onDelete?.(item);
        setDeleteItem(null);
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "De actie is mislukt.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={`crud-container${containerClassName ? ` ${containerClassName}` : ""}`}
    >

      {/* HEADER */}
      <div className="crud-header">
        <h1 className="crud-title">{title}</h1>

        {showAddButtons && (
          <button
            type="button"
            className="crud-add-top"
            title="Toevoegen"
            aria-label="Toevoegen"
            onClick={() => {
              setError(null);
              setCreating(true);
            }}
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
      {error && (
        <p className="crud-error" role="alert">
          {error}
        </p>
      )}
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
                {columns.map((column, colIndex) => {
                  const cellValue = item[column.key];

                  return (
                    <td key={colIndex}>
                      {column.key === "color" && isHexColor(cellValue) ? (
                        <span className="crud-color-cell">
                          <span
                            className="crud-color-preview"
                            aria-hidden="true"
                            style={{ backgroundColor: cellValue }}
                          />
                          {cellValue}
                        </span>
                      ) : (
                        cellValue
                      )}
                    </td>
                  );
                })}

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

                      {showDeleteButton && (
                        <button
                          className="crud-delete"
                          onClick={() => setDeleteItem(item)}
                          title="Verwijderen"
                          aria-label="Verwijderen"
                        >
                          <Trash2 size={17} />
                        </button>
                      )}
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
          onConfirm={() => void handleConfirmation(archiveItem, "archive")}
          disabled={saving}
          error={error}
        />
      )}

      {deleteItem !== null && (
        <CrudConfirmationModal
          variant="delete"
          onCancel={() => setDeleteItem(null)}
          onConfirm={() => void handleConfirmation(deleteItem, "delete")}
          disabled={saving}
          error={error}
        />
      )}

      {restoreItem !== null && (
        <CrudConfirmationModal
          variant="restore"
          onCancel={() => setRestoreItem(null)}
          onConfirm={() => void handleConfirmation(restoreItem, "restore")}
          disabled={saving}
          error={error}
        />
      )}

      {editItem !== null && (
        <CrudEditModal
          item={editItem}
          columns={columns}
          fields={editableFields}
          locationPicker={locationPicker}
          error={error}
          saving={saving}
          onClose={() => setEditItem(null)}
          onSave={(updatedItem, uploads) =>
            void handleUpdate(updatedItem, uploads)
          }
          mode="update"
        />
      )}

      {creating && (
        <CrudEditModal
          item={{}}
          columns={columns}
          fields={editableFields}
          locationPicker={locationPicker}
          error={error}
          saving={saving}
          onClose={() => setCreating(false)}
          onSave={(newItem, uploads) => void handleCreate(newItem, uploads)}
          mode="create"
        />
      )}

      {showAddButtons && (
        <button
          type="button"
          className="crud-add crud-add-bottom"
          title="Toevoegen"
          aria-label="Toevoegen"
          onClick={() => {
            setError(null);
            setCreating(true);
          }}
        >
          <Plus size={20} />
          Toevoegen
        </button>
      )}

    </div>
  );
}
