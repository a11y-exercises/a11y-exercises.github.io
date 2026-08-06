import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LabApp } from "../../components/lab-app";
import { exercises, type ExerciseId } from "../../lib/exercises";

interface PageProps {
  params: Promise<{ id: string }>;
}

/** Prerender one static page per exercise so each has its own indexable URL. */
export function generateStaticParams() {
  return exercises.map((exercise) => ({ id: String(exercise.id) }));
}

function findExercise(id: string) {
  return exercises.find((exercise) => String(exercise.id) === id);
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const exercise = findExercise((await params).id);
  if (!exercise) return {};

  const description = `${exercise.summary} A hands-on web accessibility exercise you solve in the browser.`;

  return {
    title: exercise.title,
    description,
    alternates: {
      // Exercise 1 is also the site root; point search engines at that one.
      canonical: exercise.id === 1 ? "/" : `/exercise/${exercise.id}/`,
    },
    // Nested metadata objects replace rather than merge, so repeat the shared
    // parts from the root layout here.
    openGraph: {
      type: "article",
      siteName: "Accessibility Exercises",
      locale: "en",
      title: `${exercise.title} — Accessibility Exercises`,
      description,
      url: `/exercise/${exercise.id}/`,
      images: [
        {
          url: "/icon.png",
          width: 512,
          height: 512,
          alt: "Accessibility Exercises",
        },
      ],
    },
    twitter: {
      card: "summary",
      title: `${exercise.title} — Accessibility Exercises`,
      description,
      images: ["/icon.png"],
    },
  };
}

export default async function ExercisePage({ params }: PageProps) {
  const exercise = findExercise((await params).id);
  if (!exercise) notFound();

  return <LabApp initialExerciseId={exercise.id as ExerciseId} />;
}
