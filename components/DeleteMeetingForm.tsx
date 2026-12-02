'use client';

import { deleteMeeting } from '@/lib/actions';

export default function DeleteMeetingForm({
  id,
  date,
}: {
  id: number;
  date: string;
}) {
  return (
    <form
      action={deleteMeeting.bind(null, id)}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Delete the meeting on ${date}? This cannot be undone.`
        );
        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        aria-label={`Delete meeting on ${date}`}
        className="inline-flex rounded-md border border-red-700 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
      >
        Delete
      </button>
    </form>
  );
}