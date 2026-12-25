"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-start justify-center px-4 py-24 sm:px-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
        Error
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-primary">
        Something went wrong
      </h1>
      <p className="mt-4 text-base leading-7 text-secondary">
        The page could not be loaded. Try again. If the problem continues, open
        the console from the home page.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-medium text-background"
      >
        Try again
      </button>
    </div>
  );
}
