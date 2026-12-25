import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-start justify-center px-4 py-24 sm:px-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
        404
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-primary">
        Page not found
      </h1>
      <p className="mt-4 text-base leading-7 text-secondary">
        That address is not part of Promptimizer. Return home, or open the
        console to route a request.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-background"
        >
          Back to home
        </Link>
        <Link
          href="/console"
          className="inline-flex h-11 items-center rounded-full border border-primary/15 px-5 text-sm font-medium text-primary"
        >
          Open console
        </Link>
      </div>
    </div>
  );
}
