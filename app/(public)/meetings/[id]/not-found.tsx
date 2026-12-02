import Link from 'next/link';

export default function MeetingNotFound() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-slate-900">Meeting not found</h1>
      <p className="text-slate-700">
        We could not find that meeting. It may have been deleted, or the link may be incorrect.
      </p>
      <Link href="/meetings" className="text-amber-900 underline">
        Back to meetings
      </Link>
    </div>
  );
}