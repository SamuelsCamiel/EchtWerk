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

  const [pinPoints, courses, labels] = await Promise.all([
    prisma.pinPoints.findMany({
    where: { archivedAt: null },
    select: {
      id: true,
      Title: true,
      Description: true,
      ShortDesc: true,
      CompName: true,
      StudentName: true,
      latitude: true,
      longitude: true,
      courseId: true,
      labelId: true,
      course: { select: { FilterName: true } },
      label: { select: { LabelName: true } },
    },
    }),
    prisma.course.findMany({
      where: { archivedAt: null },
      select: { id: true, FilterName: true },
    }),
    prisma.label.findMany({
      where: { archivedAt: null },
      select: { id: true, LabelName: true },
    }),
  ]);
  const data = pinPoints.map(
    ({
      id,
      Title,
      Description,
      ShortDesc,
      CompName,
      StudentName,
      latitude,
      longitude,
      courseId,
      labelId,
      course,
      label,
    }) => ({
      id,
      title: Title,
      description: Description,
      shortDesc: ShortDesc,
      compName: CompName,
      student: StudentName,
      latitude,
      longitude,
      courseId,
      labelId,
      course: course.FilterName,
      label: label.LabelName,
    }),
  );

  return (
    <CrudTable
      title="Pinpoints"
      columns={columns}
      data={data}
      apiEndpoint="/api/auth/pinpoints"
      locationPicker={{
        latitudeKey: "latitude",
        longitudeKey: "longitude",
      }}
      apiFieldMap={{
        title: "Title",
        description: "Description",
        shortDesc: "ShortDesc",
        compName: "CompName",
        student: "StudentName",
        latitude: "latitude",
        longitude: "longitude",
        courseId: "courseId",
        labelId: "labelId",
      }}
      formFields={[
        { key: "title", label: "Pinpoint", required: true },
        {
          key: "description",
          label: "Omschrijving",
          required: true,
        },
        {
          key: "shortDesc",
          label: "Korte omschrijving",
          required: true,
        },
        {
          key: "compName",
          label: "Componentnaam",
          required: true,
        },
        {
          key: "student",
          label: "Student",
          required: true,
        },
        {
          key: "latitude",
          label: "Breedtegraad (latitude)",
          type: "number",
          required: true,
          min: -90,
          max: 90,
          step: "any",
        },
        {
          key: "longitude",
          label: "Lengtegraad (longitude)",
          type: "number",
          required: true,
          min: -180,
          max: 180,
          step: "any",
        },
        {
          key: "courseId",
          label: "Opleiding",
          type: "select",
          required: true,
          displayKey: "course",
          options: courses.map(({ id, FilterName }) => ({
            value: id,
            label: FilterName,
          })),
        },
        {
          key: "labelId",
          label: "Label",
          type: "select",
          required: true,
          displayKey: "label",
          options: labels.map(({ id, LabelName }) => ({
            value: id,
            label: LabelName,
          })),
        },
      ]}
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
