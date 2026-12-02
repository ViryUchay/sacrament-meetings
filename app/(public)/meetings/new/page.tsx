import MeetingForm from '@/components/MeetingForm';
import { createMeeting } from '@/lib/actions';

export default function NewMeetingPage() {
  return (
    <main>
      <h1>Create meeting</h1>
      <MeetingForm action={createMeeting} />
    </main>
  );
}