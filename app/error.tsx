"use client";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error: _error, reset }: ErrorPageProps) {
  return (
    <main className="py-12">
      <div className="max-w-3xl mx-auto p-8">
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-6 space-y-4">
          <h2 className="text-xl font-medium text-destructive">Something went wrong</h2>
          <p className="text-base text-muted-foreground">
            An unexpected error occurred. Please try again or refresh the page.
          </p>
          <button
            onClick={reset}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
        </div>
      </div>
    </main>
  );
}
