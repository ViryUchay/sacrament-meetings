import MeetingForm from '@/components/MeetingForm';
import { createMeeting } from '@/lib/actions';
import { signOut } from '@/auth';

<form action={async () => { 'use server'; await signOut({ redirectTo: '/' }); }}>
  <button type="submit">Sign out</button>
</form>

export default function NewMeetingPage() {
  return (
    <main>
      <h1>Create meeting</h1>
      <MeetingForm action={createMeeting} />
    </main>
  );
}