import { Suspense } from "react";
import { connection } from "next/server";
import { BackendNavbar } from "@/app/components/Backend-Navbar";
import CrudTable from "@/app/components/CrudTable";
import { prisma } from "@/lib/prisma";

export const instant = false;

const columns = [
  { label: "Naam", key: "title" },
  { label: "Tekst hover", key: "hoverText" },
  { label: "Hoverafbeelding", key: "hoverImage" },
  { label: "Tekst klik", key: "clickText" },
  { label: "Afbeeldingen en video's", key: "mediaFiles" },
  { label: "Opleiding", key: "course" },
  { label: "Label", key: "label" },
  { label: "Adres", key: "address" },
  { label: "Latitude", key: "latitude" },
  { label: "Longitude", key: "longitude" },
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
      HoverText: true,
      Address: true,
      latitude: true,
      longitude: true,
      courseId: true,
      labelId: true,
      media: {
        select: { fileName: true, isHoverImage: true },
        orderBy: { id: "asc" },
      },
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
      HoverText,
      Address,
      latitude,
      longitude,
      courseId,
      labelId,
      media,
      course,
      label,
    }) => ({
      id,
      title: Title,
      clickText: Description,
      hoverText: HoverText ?? "—",
      hoverImage:
        media.find(({ isHoverImage }) => isHoverImage)?.fileName ?? "—",
      mediaFiles:
        media
          .filter(({ isHoverImage }) => !isHoverImage)
          .map(({ fileName }) => fileName)
          .join(", ") || "—",
      address: Address ?? "—",
      latitude: latitude ?? "—",
      longitude: longitude ?? "—",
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
      containerClassName="pinpoints-crud-container"
      locationPicker={{
        latitudeKey: "latitude",
        longitudeKey: "longitude",
      }}
      apiFieldMap={{
        title: "Title",
        clickText: "Description",
        hoverText: "HoverText",
        address: "Address",
        latitude: "latitude",
        longitude: "longitude",
        courseId: "courseId",
        labelId: "labelId",
      }}
      formFields={[
        { key: "title", label: "Naam", required: true },
        {
          key: "hoverText",
          label: "Tekst hover (alleen zichtbaar bij hover)",
          type: "textarea",
          required: true,
        },
        {
          key: "hoverImage",
          label: "Afbeelding hover (optioneel)",
          type: "file",
          required: false,
          accept: "image/jpeg,image/png,image/webp,image/gif",
          maxFileSize: 50 * 1024 * 1024,
          maxFiles: 1,
          description: "Alleen zichtbaar bij hover. Maximaal 50 MB.",
        },
        {
          key: "clickText",
          label: "Tekst klik (alleen zichtbaar na klikken)",
          type: "textarea",
          required: true,
        },
        {
          key: "mediaFiles",
          label: "Afbeeldingen en video's (zichtbaar na klikken)",
          type: "file",
          required: false,
          accept: "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime",
          multiple: true,
          maxFileSize: 50 * 1024 * 1024,
          maxFiles: 10,
          description: "Maximaal 10 bestanden van maximaal 50 MB per bestand.",
        },
        {
          key: "courseId",
          label: "Opleiding (zichtbaar na klikken)",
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
          label: "Label (zichtbaar na klikken)",
          type: "select",
          required: true,
          displayKey: "label",
          options: labels.map(({ id, LabelName }) => ({
            value: id,
            label: LabelName,
          })),
        },
        {
          key: "address",
          label: "Adres (zichtbaar na klikken)",
          required: false,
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
      ]}
      showAddButtons
    />
  );
}

function PinPointsFallback() {
  return (
    <div
      className="crud-container pinpoints-crud-container"
      aria-busy="true"
    >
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
