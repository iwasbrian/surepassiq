import { NextResponse } from "next/server";
import { isCurrentUserAdmin } from "@/lib/admin-auth";
import { AdminCourseError, createAdminCourse, type AdminCourseInput } from "@/lib/admin-courses";

export async function POST(request: Request) {
  if (!(await isCurrentUserAdmin())) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const input = (await request.json()) as AdminCourseInput;

  try {
    const course = await createAdminCourse(input);
    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    if (error instanceof AdminCourseError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
