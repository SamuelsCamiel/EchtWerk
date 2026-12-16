
"use client";

import { Pencil, Archive, Plus } from "lucide-react";
import "../Styling/crud-table.css";

export default function CrudTable({
  title,
  columns = [],
  data = [],
  onUpdate,
  onArchive,
  onAdd,
}: any) {
  return (
    <div className="crud-container">

{/* HEADER: CENTERED TITLE + ADD BUTTON */}
<div className="crud-header">
  <h1 className="crud-title">{title}</h1>

  <button
    className="crud-add-top"
    onClick={onAdd}
    title="Toevoegen"
    aria-label="Toevoegen"
  >
    <Plus size={24} />
  </button>
</div>

      {/* TABLE */}
      <div className="crud-table-wrapper">
        <table className="crud-table">

          <thead>
            <tr>
              {columns.map((column: any, index: number) => (
                <th key={index}>{column.label}</th>
              ))}

              <th>Acties</th>
            </tr>
          </thead>

          <tbody>
            {data.map((item: any, index: number) => (
              <tr key={item.id ?? index}>

                {columns.map((column: any, colIndex: number) => (
                  <td key={colIndex}>
                    {item[column.key]}
                  </td>
                ))}

                <td className="crud-actions">
                  <button
                    className="crud-update"
                    onClick={() => onUpdate?.(item)}
                    title="Update"
                    aria-label="Update"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    className="crud-archive"
                    onClick={() => onArchive?.(item)}
                    title="Archive"
                    aria-label="Archive"
                  >
                    <Archive size={17} />
                  </button>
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

      {/* BOTTOM ADD BUTTON */}
      <button
        className="crud-add crud-add-bottom"
        onClick={onAdd}
        title="Toevoegen"
        aria-label="Toevoegen"
      >
        <Plus size={20} />
        Toevoegen
      </button>

    </div>
  );
}
