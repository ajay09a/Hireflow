import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative isolate mx-auto max-w-7xl overflow-hidden px-6 py-24 text-center md:py-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/10 blur-[120px] md:w-[500px]"
        />
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-primary">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Your future starts here
        </span>

        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-7xl">
          Find work that{" "}
          <span className="text-primary">
            moves you forward.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
          Discover job opportunities, connect with recruiters,
          and take the next step in your career.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/jobs"
            className="rounded-lg bg-primary px-8 py-3.5 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Explore Jobs
          </Link>

          <Link
            href="/register"
            className="rounded-lg border border-border px-8 py-3.5 font-semibold transition-colors hover:border-primary hover:text-primary"
          >
            Get Started
          </Link>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <h2 className="text-center text-3xl font-bold tracking-tight md:text-4xl">
            Your career. <span className="text-primary">Simplified.</span>
          </h2>

          <p className="mt-4 text-center text-muted">
            Three simple steps towards your next opportunity.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Discover",
                description:
                  "Explore job opportunities that match your skills and career goals.",
              },
              {
                number: "02",
                title: "Apply",
                description:
                  "Submit your application and share your resume with recruiters.",
              },
              {
                number: "03",
                title: "Track",
                description:
                  "Manage your applications and stay updated on their progress.",
              },
            ].map((feature) => (
              <article
                key={feature.number}
                className="rounded-2xl border border-border bg-surface p-8 transition-colors hover:border-primary/50"
              >
                <span className="text-3xl font-bold text-primary">
                  {feature.number}
                </span>

                <h3 className="mt-6 text-xl font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-relaxed text-muted">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-8 md:flex-row">
          <Link href="/" className="text-xl font-bold tracking-tight">
            HireFlow<span className="text-primary">.</span>
          </Link>

          <p className="text-sm text-muted">
            &copy; 2026 HireFlow.
            All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <Link
              href="/jobs"
              className="text-sm text-muted transition-colors hover:text-primary"
            >
              Explore Jobs
            </Link>

            <Link
              href="/register"
              className="text-sm text-muted transition-colors hover:text-primary"
            >
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}