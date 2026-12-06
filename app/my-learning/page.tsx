import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MyLearningDashboard } from "@/components/learning/my-learning-dashboard";
import { getAllCourses } from "@/lib/admin-courses";

export default async function MyLearningPage() {
  const courses = await getAllCourses();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-muted/20">
        <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-12">
          <MyLearningDashboard courses={courses} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
