import { Suspense } from "react";
import { connection } from "next/server";
import { BackendNavbar } from "@/app/components/Backend-Navbar";
import CrudTable from "@/app/components/CrudTable";
import { prisma } from "@/lib/prisma";

export const instant = false;

const columns = [
  { label: "Pinpoint", key: "title" },
  { label: "Omschrijving", key: "description" },
  { label: "Student", key: "student" },
  { label: "Opleiding", key: "course" },
  { label: "Label", key: "label" },
];

export default function Backend() {
  return (
    <main className="admin-layout">
      <BackendNavbar />
      <div className="admin-content">
        <Suspense fallback={<PinPointsFallback />}>
          <PinPointsTable />
        </Suspense>
      </div>
    </main>
  );
}

async function PinPointsTable() {
  await connection();

  const pinPoints = await prisma.pinPoints.findMany({
    where: { archivedAt: null },
    select: {
      id: true,
      Title: true,
      Description: true,
      StudentName: true,
      course: { select: { FilterName: true } },
      label: { select: { LabelName: true } },
    },
  });
  const data = pinPoints.map(
    ({ id, Title, Description, StudentName, course, label }) => ({
      id,
      title: Title,
      description: Description,
      student: StudentName,
      course: course.FilterName,
      label: label.LabelName,
    }),
  );

  return (
    <CrudTable
      title="Pinpoints"
      columns={columns}
      data={data}
      showAddButtons
    />
  );
}

function PinPointsFallback() {
  return (
    <div className="crud-container" aria-busy="true">
      <div className="crud-header">
        <h1 className="crud-title">Pinpoints</h1>
      </div>
      <div className="crud-table-wrapper">
        <table className="crud-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
              <th>Acties</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={columns.length + 1} role="status">
                Pinpoints laden...
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
