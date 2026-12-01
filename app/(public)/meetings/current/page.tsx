import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { getMeetings } from '@/lib/meetings-db';

function CurrentMeetingLoading() {
  return <p className="p-6 text-slate-600">Loading current meeting...</p>;
}

async function CurrentMeetingContent() {
  await connection();

  const meetings = await getMeetings();

  const today = new Date();
  const currentSunday = new Date(today);

  currentSunday.setDate(today.getDate() - today.getDay());

  const sundayDate = [
    currentSunday.getFullYear(),
    String(currentSunday.getMonth() + 1).padStart(2, '0'),
    String(currentSunday.getDate()).padStart(2, '0'),
  ].join('-');

  const currentMeeting = meetings.find(
    (meeting) => meeting.date === sundayDate
  );

  if (currentMeeting) {
    redirect(`/meetings/${currentMeeting.id}`);
  }

  if (meetings.length > 0) {
    redirect(`/meetings/${meetings[0].id}`);
  }

  return <p>No meeting programs are available.</p>;
}

export default function CurrentMeetingPage() {
  return (
    <Suspense fallback={<CurrentMeetingLoading />}>
      <CurrentMeetingContent />
    </Suspense>
  );
}