'use client';

import Link from 'next/link';

export default function MeetingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="space-y-4">
      <h1 className="text-3xl font-bold text-slate-900">Something went wrong</h1>
      <p className="text-slate-700">
        {error.message || 'An unexpected error occurred while handling your meetings.'}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-amber-800 px-4 py-2 font-semibold text-white hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2"
        >
          Try Again
        </button>
        <Link href="/meetings" className="text-amber-900 underline">
          Back to meetings
        </Link>
      </div>
    </div>
  );
}