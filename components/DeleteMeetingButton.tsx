import { deleteMeeting } from '@/lib/actions';

interface DeleteMeetingButtonProps {
  meetingId: number;
}

export default function DeleteMeetingButton({ meetingId }: DeleteMeetingButtonProps) {
  return (
    <form action={deleteMeeting.bind(null, meetingId)}>
      <button
        type="submit"
        className="rounded-lg border border-red-700 px-5 py-3 font-semibold text-red-800 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
      >
        Delete Meeting
      </button>
    </form>
  );
}