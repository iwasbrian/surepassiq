import { notFound } from "next/navigation";
import { AdminCourseForm } from "@/components/admin/admin-course-form";
import { getAdminCourseById } from "@/lib/admin-courses";

interface EditAdminCoursePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAdminCoursePage(props: EditAdminCoursePageProps) {
  const { id } = await props.params;
  const course = await getAdminCourseById(id);

  if (!course) {
    notFound();
  }

  const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...initialValue } = course;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit course</h1>
        <p className="text-sm text-muted-foreground">{course.title || "Untitled course"}</p>
      </div>
      <AdminCourseForm mode="edit" courseId={course.id} initialValue={initialValue} />
    </div>
  );
}
