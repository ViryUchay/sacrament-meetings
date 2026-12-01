'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { notFound, redirect } from 'next/navigation';
import {
  createMeeting as createMeetingDb,
  updateMeeting as updateMeetingDb,
  deleteMeeting as deleteMeetingDb,
} from './meetings-db';
import type { SacramentMeeting, SpeakerItem, WardBusinessItem } from './types';

const SPEAKER_FORMAT_MESSAGE =
  'Enter each speaker as Name | Topic | speaker, or Name | Topic | musical-number.';

const lines = (value: string) =>
  value.split('\n').map((line) => line.trim()).filter(Boolean);

const speakersField = z
  .string()
  .default('')
  .transform((value, ctx): SpeakerItem[] => {
    const items: SpeakerItem[] = [];
    for (const line of lines(value)) {
      const [name = '', topic = '', type = 'speaker'] = line.split('|').map((p) => p.trim());
      if (!name || !topic) {
        ctx.addIssue({ code: 'custom', message: SPEAKER_FORMAT_MESSAGE });
        return z.NEVER;
      }
      items.push({ name, topic, type: type === 'musical-number' ? 'musical-number' : 'speaker' });
    }
    return items;
  });

const wardBusinessField = z
  .string()
  .default('')
  .transform((value): WardBusinessItem[] =>
    lines(value).map((description) => ({ description }))
  );

const hymnNumber = (label: string) =>
  z.coerce
    .number({ message: `${label} number must be a number.` })
    .int(`${label} number must be a whole number.`)
    .min(1, `${label} number must be at least 1.`);

// Not exported: a 'use server' file may only export async functions.
const MeetingFormSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Please choose a valid date.'),
  meetingType: z.enum(['testimony', 'regular', 'stake', 'general', 'special'], {
    message: 'Please choose a meeting type.',
  }),
  presiding: z.string().trim().min(1, 'Presiding is required.'),
  conducting: z.string().trim().min(1, 'Conducting is required.'),
  announcements: z.string().default('').transform(lines),

  openingHymnNumber: hymnNumber('Opening hymn'),
  openingHymnTitle: z.string().trim().min(1, 'Opening hymn title is required.'),
  openingPrayer: z.string().trim().min(1, 'Opening prayer is required.'),

  sacramentHymnNumber: hymnNumber('Sacrament hymn'),
  sacramentHymnTitle: z.string().trim().min(1, 'Sacrament hymn title is required.'),

  closingHymnNumber: hymnNumber('Closing hymn'),
  closingHymnTitle: z.string().trim().min(1, 'Closing hymn title is required.'),
  closingPrayer: z.string().trim().min(1, 'Closing prayer is required.'),

  // An unchecked checkbox is absent from FormData.
  stakeBusiness: z
    .string()
    .optional()
    .transform((v) => v === 'on' || v === 'true'),

  speakers: speakersField,
  wardBusiness: wardBusinessField,
});

export type State = {
  message?: string | null;
  errors?: Record<string, string[] | undefined>;
  values?: Record<string, string>; // submitted values, so the form keeps user input
};

type ParsedForm = z.infer<typeof MeetingFormSchema>;

function toMeeting(d: ParsedForm): Omit<SacramentMeeting, 'id'> {
  return {
    date: d.date,
    meetingType: d.meetingType,
    presiding: d.presiding,
    conducting: d.conducting,
    announcements: d.announcements,
    openingHymn: { number: d.openingHymnNumber, title: d.openingHymnTitle },
    openingPrayer: d.openingPrayer,
    wardBusiness: d.wardBusiness,
    stakeBusiness: d.stakeBusiness,
    sacramentHymn: { number: d.sacramentHymnNumber, title: d.sacramentHymnTitle },
    speakers: d.speakers,
    closingHymn: { number: d.closingHymnNumber, title: d.closingHymnTitle },
    closingPrayer: d.closingPrayer,
  };
}

function validationState(error: z.ZodError, formData: FormData): State {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === 'string') values[key] = value;
  }
  return {
    message: 'Please fix the errors below.',
    errors: error.flatten().fieldErrors, // Zod 4: z.flattenError(error).fieldErrors
    values,
  };
}

export async function createMeeting(
  _prevState: State,
  formData: FormData
): Promise<State> {
  const parsed = MeetingFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationState(parsed.error, formData);

  try {
    await createMeetingDb(toMeeting(parsed.data));
  } catch (error) {
    console.error('createMeeting failed:', error);
    throw new Error('Could not create the meeting. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings'); // outside try/catch: redirect works by throwing
}

export async function updateMeeting(
  id: number,
  _prevState: State,
  formData: FormData
): Promise<State> {
  const parsed = MeetingFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationState(parsed.error, formData);

  let updated: SacramentMeeting | undefined;
  try {
    updated = await updateMeetingDb(id, { ...toMeeting(parsed.data), id });
  } catch (error) {
    console.error('updateMeeting failed:', error);
    throw new Error('Could not update the meeting. Please try again.');
  }

  if (!updated) notFound();

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function deleteMeeting(id: number): Promise<void> {
  try {
    await deleteMeetingDb(id);
  } catch (error) {
    console.error('deleteMeeting failed:', error);
    throw new Error('Could not delete the meeting. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}