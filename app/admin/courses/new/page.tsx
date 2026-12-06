import { AdminCourseForm } from "@/components/admin/admin-course-form";
import { createEmptyAdminCourse } from "@/lib/admin-courses";

export default function NewAdminCoursePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">New course</h1>
        <p className="text-sm text-muted-foreground">
          Save as a draft any time; publishing requires at least one module with a lesson and one quiz question.
        </p>
      </div>
      <AdminCourseForm mode="create" initialValue={createEmptyAdminCourse()} />
    </div>
  );
}
