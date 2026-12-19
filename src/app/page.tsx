import { Suspense } from "react";
import { PlannerApp } from "@/components/PlannerApp";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-4 py-10 text-muted">
          Loading planner…
        </main>
      }
    >
      <PlannerApp />
    </Suspense>
  );
}
