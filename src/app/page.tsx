import { Suspense } from "react";
import { PlannerApp } from "@/components/PlannerApp";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="page-shell text-muted">Loading planner…</main>
      }
    >
      <PlannerApp />
    </Suspense>
  );
}
