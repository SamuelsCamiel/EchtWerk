import { prisma } from "@/lib/prisma";
import {
  toMapPinpoint,
  type PublicPinpointsResponse,
} from "@/lib/map-pinpoints";
import { NextResponse } from "next/server";

export async function GET() {
  const [rows, courses, labels] = await Promise.all([
    prisma.pinPoints.findMany({
      where: {
        archivedAt: null,
        latitude: { not: null },
        longitude: { not: null },
        course: { is: { archivedAt: null } },
        label: { is: { archivedAt: null } },
      },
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
        course: {
          select: { FilterName: true, FilterColor: true },
        },
        label: {
          select: { LabelName: true, LabelColor: true },
        },
      },
      orderBy: { id: "asc" },
    }),
    prisma.course.findMany({
      where: { archivedAt: null },
      select: { id: true, FilterName: true, FilterColor: true },
      orderBy: { FilterName: "asc" },
    }),
    prisma.label.findMany({
      where: { archivedAt: null },
      select: { id: true, LabelName: true, LabelColor: true },
      orderBy: { LabelName: "asc" },
    }),
  ]);

  const pinpoints = rows.flatMap((row) => {
    const pinpoint = toMapPinpoint(row);
    return pinpoint ? [pinpoint] : [];
  });

  const response: PublicPinpointsResponse = {
    pinpoints,
    courses: courses.map(({ id, FilterName, FilterColor }) => ({
      id,
      name: FilterName,
      color: FilterColor,
    })),
    labels: labels.map(({ id, LabelName, LabelColor }) => ({
      id,
      name: LabelName,
      color: LabelColor,
    })),
  };

  return NextResponse.json(response);
}