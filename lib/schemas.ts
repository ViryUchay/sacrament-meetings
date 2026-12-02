import { z } from 'zod';

export const MEETING_TYPES = [
  'regular',
  'testimony',
  'stake',
  'general',
  'special',
] as const;

const hymnSchema = (label: string) =>
  z.object({
    number: z
      .string()
      .trim()
      .regex(/^[1-9]\d*$/, `${label}: enter a valid hymn number.`)
      .transform(Number),
    title: z.string().trim().min(1, `${label}: enter a hymn title.`),
  });

const speakerSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required.'),
    topic: z.string().trim(),
    type: z.enum(['speaker', 'musical-number']),
  })
  .refine((s) => s.type === 'musical-number' || s.topic.length > 0, {
    message: 'Topic is required for a speaker.',
    path: ['topic'],
  });

export const MeetingFormSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date.'),
  meetingType: z.enum(MEETING_TYPES),
  presiding: z.string().trim().min(1, 'Presiding is required.'),
  conducting: z.string().trim().min(1, 'Conducting is required.'),
  announcements: z.array(z.string().trim().min(1, 'Announcement cannot be empty.')),
  openingHymn: hymnSchema('Opening hymn'),
  openingPrayer: z.string().trim().min(1, 'Opening prayer is required.'),
  wardBusiness: z.array(
    z.object({
      description: z.string().trim().min(1, 'Description cannot be empty.'),
    })
  ),
  stakeBusiness: z.boolean(),
  sacramentHymn: hymnSchema('Sacrament hymn'),
  speakers: z.array(speakerSchema),
  closingHymn: hymnSchema('Closing hymn'),
  closingPrayer: z.string().trim().min(1, 'Closing prayer is required.'),
});

export type MeetingFormData = z.infer<typeof MeetingFormSchema>;

// Returned by create/update actions to useActionState.
// errors keys look like "presiding", "openingHymn.title", "speakers.0.topic".
export type State = {
  message?: string | null;
  errors?: Record<string, string[]>;
  values?: Record<string, unknown>;
};