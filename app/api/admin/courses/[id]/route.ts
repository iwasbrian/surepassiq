import { NextResponse } from "next/server";
import { isCurrentUserAdmin } from "@/lib/admin-auth";
import { AdminCourseError, deleteAdminCourse, updateAdminCourse, type AdminCourseInput } from "@/lib/admin-courses";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  if (!(await isCurrentUserAdmin())) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const { id } = await params;
  const input = (await request.json()) as AdminCourseInput;

  try {
    const course = await updateAdminCourse(id, input);
    return NextResponse.json(course);
  } catch (error) {
    if (error instanceof AdminCourseError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  if (!(await isCurrentUserAdmin())) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const { id } = await params;
  await deleteAdminCourse(id);
  return NextResponse.json({ ok: true });
}
