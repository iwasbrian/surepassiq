"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function DeleteCourseButton({ courseId }: { courseId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  async function handleClick() {
    if (!confirming) {
      setConfirming(true);
      return;
    }

    const response = await fetch(`/api/admin/courses/${courseId}`, { method: "DELETE" });
    if (response.ok) {
      startTransition(() => router.refresh());
    }
  }

  return (
    <Button
      type="button"
      variant={confirming ? "destructive" : "outline"}
      size="sm"
      disabled={isPending}
      onClick={handleClick}
      onBlur={() => setConfirming(false)}
    >
      {confirming ? "Confirm delete" : "Delete"}
    </Button>
  );
}
