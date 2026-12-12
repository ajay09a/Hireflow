import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <section className="mx-auto max-w-7xl px-6 py-24 text-center">
        <span className="font-semibold text-blue-600">
          Welcome to HireFlow
        </span>

        <h1 className="mt-4 text-4xl font-bold md:text-6xl">
          Find your next opportunity.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
          Discover job opportunities, connect with recruiters,
          and take the next step in your career.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/jobs"
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
          >
            Explore Jobs
          </Link>

          <Link
            href="/register"
            className="rounded-lg border border-gray-300 px-6 py-3 font-medium hover:bg-gray-100"
          >
            Get Started
          </Link>
        </div>
      </section>
    </main>
  );
}