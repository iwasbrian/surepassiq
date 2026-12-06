import { promises as fs } from "fs";
import path from "path";
import { courses as staticCourses, type Course, type CourseModule } from "@/constants";

export interface AdminCourse extends Course {
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AdminCourseInput = Omit<Course, "id" | "lectures"> & {
  published: boolean;
};

export class AdminCourseError extends Error {}

const DATA_FILE = path.join(process.cwd(), "data", "admin-courses.json");

async function readEntries(): Promise<AdminCourse[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function writeEntries(entries: AdminCourse[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, `${JSON.stringify(entries, null, 2)}\n`, "utf-8");
}

function countLectures(modules: CourseModule[]): number {
  return modules.reduce((total, courseModule) => total + courseModule.lessons.length, 0);
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "");

  return slug || "course";
}

async function assertSlugAvailable(slug: string, excludeId?: string): Promise<void> {
  if (staticCourses.some((course) => course.slug === slug)) {
    throw new AdminCourseError(`The slug "${slug}" is already used by an existing course.`);
  }

  const entries = await readEntries();
  if (entries.some((entry) => entry.slug === slug && entry.id !== excludeId)) {
    throw new AdminCourseError(`The slug "${slug}" is already used by another admin course.`);
  }
}

function validateForPublish(input: AdminCourseInput & { slug: string }): void {
  const errors: string[] = [];

  if (!input.title.trim()) {
    errors.push("Title is required.");
  }
  if (!input.category.trim()) {
    errors.push("Category is required.");
  }
  if (input.modules.length === 0 || input.modules.every((courseModule) => courseModule.lessons.length === 0)) {
    errors.push("Add at least one module with at least one lesson.");
  }
  if (input.assessment.questions.length === 0) {
    errors.push("Add at least one quiz question.");
  }
  for (const question of input.assessment.questions) {
    if (!question.prompt.trim()) {
      errors.push("Every quiz question needs a prompt.");
    }
    if (question.options.length < 2) {
      errors.push(`Question "${question.prompt || "untitled"}" needs at least 2 options.`);
    }
    if (question.correctOption < 0 || question.correctOption >= question.options.length) {
      errors.push(`Question "${question.prompt || "untitled"}" needs a correct answer selected.`);
    }
  }
  if (input.assessment.passMark < 1 || input.assessment.passMark > 100) {
    errors.push("Pass mark must be between 1 and 100.");
  }

  if (errors.length > 0) {
    throw new AdminCourseError(errors.join(" "));
  }
}

export async function listAdminCourses(): Promise<AdminCourse[]> {
  const entries = await readEntries();
  return [...entries].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

export async function getAdminCourseById(id: string): Promise<AdminCourse | undefined> {
  const entries = await readEntries();
  return entries.find((entry) => entry.id === id);
}

export async function getPublishedAdminCourses(): Promise<Course[]> {
  const entries = await readEntries();
  return entries
    .filter((entry) => entry.published)
    .map(({ published: _published, createdAt: _createdAt, updatedAt: _updatedAt, ...course }) => course);
}

export async function getAllCourses(): Promise<Course[]> {
  const adminCourses = await getPublishedAdminCourses();
  return [...staticCourses, ...adminCourses];
}

export async function createAdminCourse(input: AdminCourseInput): Promise<AdminCourse> {
  const slug = slugify(input.slug.trim() ? input.slug : input.title);
  await assertSlugAvailable(slug);

  if (input.published) {
    validateForPublish({ ...input, slug });
  }

  const now = new Date().toISOString();
  const entry: AdminCourse = {
    ...input,
    id: crypto.randomUUID(),
    slug,
    lectures: countLectures(input.modules),
    createdAt: now,
    updatedAt: now,
  };

  const entries = await readEntries();
  entries.push(entry);
  await writeEntries(entries);
  return entry;
}

export async function updateAdminCourse(id: string, input: AdminCourseInput): Promise<AdminCourse> {
  const entries = await readEntries();
  const index = entries.findIndex((entry) => entry.id === id);
  if (index === -1) {
    throw new AdminCourseError("Course not found.");
  }

  const slug = slugify(input.slug.trim() ? input.slug : input.title);
  await assertSlugAvailable(slug, id);

  if (input.published) {
    validateForPublish({ ...input, slug });
  }

  const updated: AdminCourse = {
    ...input,
    id,
    slug,
    lectures: countLectures(input.modules),
    createdAt: entries[index].createdAt,
    updatedAt: new Date().toISOString(),
  };

  entries[index] = updated;
  await writeEntries(entries);
  return updated;
}

export async function deleteAdminCourse(id: string): Promise<void> {
  const entries = await readEntries();
  await writeEntries(entries.filter((entry) => entry.id !== id));
}

export function createEmptyAdminCourse(): AdminCourseInput {
  const lastUpdated = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return {
    title: "",
    slug: "",
    description: "",
    instructor: {
      name: "SurePass Certified Instructor",
      avatar: "/surepass.jpeg",
      title: "Course Team",
    },
    image: "",
    price: 0,
    originalPrice: 0,
    rating: 0,
    reviewsCount: 0,
    studentsCount: 0,
    duration: "",
    level: "Beginner",
    category: "",
    subcategory: "",
    bestseller: false,
    featured: false,
    lastUpdated,
    language: "English",
    whatYouWillLearn: [],
    requirements: [],
    targetAudience: [],
    skills: [],
    modules: [],
    assessment: {
      id: crypto.randomUUID(),
      title: "",
      description: "",
      passMark: 70,
      questions: [],
    },
    resources: [],
    published: false,
  };
}
