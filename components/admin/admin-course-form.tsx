"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, X } from "lucide-react";
import { categories, type Course, type CourseLesson, type CourseModule, type CourseResource, type AssessmentQuestion } from "@/constants";
import type { AdminCourseInput } from "@/lib/admin-courses";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StringListField } from "@/components/admin/string-list-field";

const LEVELS: Course["level"][] = ["Beginner", "Intermediate", "Advanced", "All Levels"];
const LESSON_KINDS: CourseLesson["kind"][] = ["video", "reading", "lab", "reflection"];
const RESOURCE_KINDS: CourseResource["kind"][] = ["worksheet", "template", "checklist", "guide"];

interface AdminCourseFormProps {
  mode: "create" | "edit";
  courseId?: string;
  initialValue: AdminCourseInput;
}

function slugifyPreview(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "");
}

export function AdminCourseForm({ mode, courseId, initialValue }: AdminCourseFormProps) {
  const router = useRouter();
  const [value, setValue] = useState<AdminCourseInput>(initialValue);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof AdminCourseInput>(key: K, next: AdminCourseInput[K]) {
    setValue((current) => ({ ...current, [key]: next }));
  }

  function updateInstructor<K extends keyof AdminCourseInput["instructor"]>(
    key: K,
    next: AdminCourseInput["instructor"][K],
  ) {
    setValue((current) => ({ ...current, instructor: { ...current.instructor, [key]: next } }));
  }

  function addModule() {
    const newModule: CourseModule = { id: crypto.randomUUID(), title: "", summary: "", lessons: [] };
    update("modules", [...value.modules, newModule]);
  }
  function updateModule(index: number, patch: Partial<CourseModule>) {
    update("modules", value.modules.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }
  function removeModule(index: number) {
    update("modules", value.modules.filter((_, i) => i !== index));
  }
  function addLesson(moduleIndex: number) {
    const newLesson: CourseLesson = {
      id: crypto.randomUUID(),
      title: "",
      kind: "video",
      durationMinutes: 10,
      summary: "",
      objectives: [],
    };
    updateModule(moduleIndex, { lessons: [...value.modules[moduleIndex].lessons, newLesson] });
  }
  function updateLesson(moduleIndex: number, lessonIndex: number, patch: Partial<CourseLesson>) {
    const target = value.modules[moduleIndex];
    updateModule(moduleIndex, {
      lessons: target.lessons.map((lesson, i) => (i === lessonIndex ? { ...lesson, ...patch } : lesson)),
    });
  }
  function removeLesson(moduleIndex: number, lessonIndex: number) {
    const target = value.modules[moduleIndex];
    updateModule(moduleIndex, { lessons: target.lessons.filter((_, i) => i !== lessonIndex) });
  }

  function addQuestion() {
    const newQuestion: AssessmentQuestion = {
      id: crypto.randomUUID(),
      prompt: "",
      options: ["", ""],
      correctOption: 0,
      explanation: "",
    };
    update("assessment", { ...value.assessment, questions: [...value.assessment.questions, newQuestion] });
  }
  function updateQuestion(index: number, patch: Partial<AssessmentQuestion>) {
    update("assessment", {
      ...value.assessment,
      questions: value.assessment.questions.map((q, i) => (i === index ? { ...q, ...patch } : q)),
    });
  }
  function removeQuestion(index: number) {
    update("assessment", {
      ...value.assessment,
      questions: value.assessment.questions.filter((_, i) => i !== index),
    });
  }
  function addOption(questionIndex: number) {
    const question = value.assessment.questions[questionIndex];
    updateQuestion(questionIndex, { options: [...question.options, ""] });
  }
  function updateOption(questionIndex: number, optionIndex: number, text: string) {
    const question = value.assessment.questions[questionIndex];
    updateQuestion(questionIndex, {
      options: question.options.map((opt, i) => (i === optionIndex ? text : opt)),
    });
  }
  function removeOption(questionIndex: number, optionIndex: number) {
    const question = value.assessment.questions[questionIndex];
    const nextOptions = question.options.filter((_, i) => i !== optionIndex);
    const nextCorrect =
      question.correctOption === optionIndex
        ? 0
        : question.correctOption > optionIndex
          ? question.correctOption - 1
          : question.correctOption;
    updateQuestion(questionIndex, { options: nextOptions, correctOption: nextCorrect });
  }

  function addResource() {
    const newResource: CourseResource = {
      id: crypto.randomUUID(),
      title: "",
      kind: "worksheet",
      description: "",
    };
    update("resources", [...value.resources, newResource]);
  }
  function updateResource(index: number, patch: Partial<CourseResource>) {
    update("resources", value.resources.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }
  function removeResource(index: number) {
    update("resources", value.resources.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const url = mode === "create" ? "/api/admin/courses" : `/api/admin/courses/${courseId}`;
    const method = mode === "create" ? "POST" : "PUT";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}) as { error?: string });
        setError(body.error ?? "Something went wrong saving this course.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-16">
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Basics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={value.title} onChange={(e) => update("title", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                value={value.slug}
                placeholder={slugifyPreview(value.title) || "auto-generated-from-title"}
                onChange={(e) => update("slug", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={value.description}
              onChange={(e) => update("description", e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={value.category || undefined} onValueChange={(v) => update("category", v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.name}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subcategory">Subcategory</Label>
              <Input
                id="subcategory"
                value={value.subcategory}
                onChange={(e) => update("subcategory", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Level</Label>
              <Select value={value.level} onValueChange={(v) => update("level", v as Course["level"])}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Input
                id="duration"
                value={value.duration}
                placeholder="e.g. 8 hours"
                onChange={(e) => update("duration", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Input id="language" value={value.language} onChange={(e) => update("language", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image">Image URL</Label>
              <Input id="image" value={value.image} onChange={(e) => update("image", e.target.value)} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={value.price}
                onChange={(e) => update("price", Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="originalPrice">Original price</Label>
              <Input
                id="originalPrice"
                type="number"
                step="0.01"
                value={value.originalPrice}
                onChange={(e) => update("originalPrice", Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rating">Rating</Label>
              <Input
                id="rating"
                type="number"
                step="0.1"
                min={0}
                max={5}
                value={value.rating}
                onChange={(e) => update("rating", Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastUpdated">Last updated</Label>
              <Input
                id="lastUpdated"
                value={value.lastUpdated}
                onChange={(e) => update("lastUpdated", e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Checkbox
                checked={value.bestseller ?? false}
                onCheckedChange={(checked) => update("bestseller", checked === true)}
              />
              Bestseller
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Checkbox
                checked={value.featured ?? false}
                onCheckedChange={(checked) => update("featured", checked === true)}
              />
              Featured
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Checkbox
                checked={value.published}
                onCheckedChange={(checked) => update("published", checked === true)}
              />
              Published (visible to learners)
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="instructorName">Instructor name</Label>
              <Input
                id="instructorName"
                value={value.instructor.name}
                onChange={(e) => updateInstructor("name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instructorTitle">Instructor title</Label>
              <Input
                id="instructorTitle"
                value={value.instructor.title}
                onChange={(e) => updateInstructor("title", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instructorAvatar">Instructor avatar URL</Label>
              <Input
                id="instructorAvatar"
                value={value.instructor.avatar}
                onChange={(e) => updateInstructor("avatar", e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Course details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <StringListField
            label="What you'll learn"
            values={value.whatYouWillLearn}
            onChange={(v) => update("whatYouWillLearn", v)}
          />
          <StringListField
            label="Requirements"
            values={value.requirements}
            onChange={(v) => update("requirements", v)}
          />
          <StringListField
            label="Target audience"
            values={value.targetAudience}
            onChange={(v) => update("targetAudience", v)}
          />
          <StringListField label="Skills" values={value.skills} onChange={(v) => update("skills", v)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Modules &amp; lessons</CardTitle>
          <Button type="button" size="sm" onClick={addModule}>
            <Plus className="h-3.5 w-3.5" />
            Add module
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          {value.modules.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No modules yet. Add one to start building the curriculum.
            </p>
          )}
          {value.modules.map((courseModule, moduleIndex) => (
            <div key={courseModule.id} className="space-y-4 rounded-2xl border border-border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Module title</Label>
                    <Input
                      value={courseModule.title}
                      onChange={(e) => updateModule(moduleIndex, { title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Module summary</Label>
                    <Input
                      value={courseModule.summary}
                      onChange={(e) => updateModule(moduleIndex, { summary: e.target.value })}
                    />
                  </div>
                </div>
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => removeModule(moduleIndex)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-3 border-l-2 border-border pl-4">
                {courseModule.lessons.map((lesson, lessonIndex) => (
                  <div key={lesson.id} className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="grid flex-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Lesson title</Label>
                          <Input
                            value={lesson.title}
                            onChange={(e) => updateLesson(moduleIndex, lessonIndex, { title: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label>Kind</Label>
                            <Select
                              value={lesson.kind}
                              onValueChange={(v) =>
                                updateLesson(moduleIndex, lessonIndex, { kind: v as CourseLesson["kind"] })
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {LESSON_KINDS.map((kind) => (
                                  <SelectItem key={kind} value={kind}>
                                    {kind}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Minutes</Label>
                            <Input
                              type="number"
                              min={1}
                              value={lesson.durationMinutes}
                              onChange={(e) =>
                                updateLesson(moduleIndex, lessonIndex, {
                                  durationMinutes: Number(e.target.value),
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeLesson(moduleIndex, lessonIndex)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <Label>Lesson summary</Label>
                      <Textarea
                        value={lesson.summary}
                        rows={2}
                        onChange={(e) => updateLesson(moduleIndex, lessonIndex, { summary: e.target.value })}
                      />
                    </div>
                    <StringListField
                      label="Objectives"
                      values={lesson.objectives}
                      onChange={(v) => updateLesson(moduleIndex, lessonIndex, { objectives: v })}
                    />
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => addLesson(moduleIndex)}>
                  <Plus className="h-3.5 w-3.5" />
                  Add lesson
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assessment (quiz)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2 sm:col-span-2">
              <Label>Assessment title</Label>
              <Input
                value={value.assessment.title}
                onChange={(e) => update("assessment", { ...value.assessment, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Pass mark (%)</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={value.assessment.passMark}
                onChange={(e) => update("assessment", { ...value.assessment, passMark: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Assessment description</Label>
            <Textarea
              value={value.assessment.description}
              rows={2}
              onChange={(e) => update("assessment", { ...value.assessment, description: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            {value.assessment.questions.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No quiz questions yet. A course needs at least one to be published.
              </p>
            )}
            {value.assessment.questions.map((question, questionIndex) => (
              <div key={question.id} className="space-y-3 rounded-2xl border border-border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <Label>Question {questionIndex + 1}</Label>
                    <Textarea
                      value={question.prompt}
                      rows={2}
                      onChange={(e) => updateQuestion(questionIndex, { prompt: e.target.value })}
                    />
                  </div>
                  <Button type="button" variant="ghost" size="icon-sm" onClick={() => removeQuestion(questionIndex)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Options (select the correct one)</Label>
                  <div className="space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <div key={optionIndex} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${question.id}`}
                          checked={question.correctOption === optionIndex}
                          onChange={() => updateQuestion(questionIndex, { correctOption: optionIndex })}
                          className="h-4 w-4 accent-primary"
                          aria-label={`Mark option ${optionIndex + 1} as correct`}
                        />
                        <Input
                          value={option}
                          onChange={(e) => updateOption(questionIndex, optionIndex, e.target.value)}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => removeOption(questionIndex, optionIndex)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => addOption(questionIndex)}>
                    <Plus className="h-3.5 w-3.5" />
                    Add option
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Explanation</Label>
                  <Textarea
                    value={question.explanation}
                    rows={2}
                    onChange={(e) => updateQuestion(questionIndex, { explanation: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>

          <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
            <Plus className="h-3.5 w-3.5" />
            Add question
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Resources</CardTitle>
          <Button type="button" size="sm" onClick={addResource}>
            <Plus className="h-3.5 w-3.5" />
            Add resource
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {value.resources.length === 0 && (
            <p className="text-sm text-muted-foreground">No downloadable resources yet.</p>
          )}
          {value.resources.map((resource, index) => (
            <div key={resource.id} className="space-y-3 rounded-xl border border-border p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input value={resource.title} onChange={(e) => updateResource(index, { title: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Kind</Label>
                    <Select
                      value={resource.kind}
                      onValueChange={(v) => updateResource(index, { kind: v as CourseResource["kind"] })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RESOURCE_KINDS.map((kind) => (
                          <SelectItem key={kind} value={kind}>
                            {kind}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => removeResource(index)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={resource.description}
                  rows={2}
                  onChange={(e) => updateResource(index, { description: e.target.value })}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : mode === "create" ? "Create course" : "Save changes"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/admin")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
