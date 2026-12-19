export default function MethodologyPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">
          Methodology
        </p>
        <h1 className="mt-2 text-3xl font-semibold">How the model works</h1>
        <p className="mt-3 text-muted">
          This planner is a scenario model, not a prediction. It turns the
          assumptions you enter into a consistent set of projections so you can
          compare allocations. Real campaigns will differ.
        </p>
      </header>

      <section className="panel p-5">
        <h2 className="text-xl font-semibold">Linear rate at very low spend</h2>
        <p className="mt-2 text-muted">
          Each channel starts with a conversions-per-dollar rate <em>r</em>. For
          CPC channels, <em>r = (1 / CPC) × conversion rate</em>. For CPM
          channels, <em>r = (1000 / CPM) × CTR × conversion rate</em>.
        </p>
      </section>

      <section className="panel p-5">
        <h2 className="text-xl font-semibold">Diminishing returns</h2>
        <p className="mt-2 text-muted">
          Extra spend buys fewer extra conversions. With saturation scale{" "}
          <em>k</em> in dollars, conversions at spend <em>s</em> equal{" "}
          <em>r × k × (1 − e^(−s / k))</em>. The next dollar returns{" "}
          <em>r × e^(−s / k)</em> conversions. Revenue is conversions times
          value per conversion. Profit is revenue minus spend. CPA is spend
          divided by conversions. ROAS is revenue divided by spend.
        </p>
      </section>

      <section className="panel p-5">
        <h2 className="text-xl font-semibold">Optimizer</h2>
        <p className="mt-2 text-muted">
          The optimizer first funds every enabled channel at its minimum spend,
          then hands out the rest in small steps equal to budget / 1000. Each
          step goes to the unlocked channel with the highest marginal return
          that is still below its maximum. For profit, allocation stops when
          the best extra dollar would not increase profit, and the leftover
          budget is reported as unspent. If the minimums already exceed the
          budget, the planner shows a validation error instead of guessing.
        </p>
      </section>

      <section className="panel p-5">
        <h2 className="text-xl font-semibold">Low / expected / high</h2>
        <p className="mt-2 text-muted">
          Low multiplies conversion rate by 0.8 and cost (CPC or CPM) by 1.2.
          Expected uses the values you entered. High multiplies conversion rate
          by 1.2 and cost by 0.8. These multipliers are constants in the engine
          so the range stays easy to explain.
        </p>
      </section>

      <p className="text-sm text-muted">
        Disclaimer: use this to pressure-test a media mix. Do not treat the
        output as a guaranteed result, a media benchmark, or financial advice.
      </p>
    </main>
  );
}
