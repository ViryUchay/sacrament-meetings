'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect, notFound } from 'next/navigation';
import {
  createMeeting as dbCreateMeeting,
  updateMeeting as dbUpdateMeeting,
  deleteMeeting as dbDeleteMeeting,
} from './meetings-db';
import { MeetingFormSchema, type State } from './schemas';
import { AuthError } from 'next-auth';
import { signIn } from '@/auth';

export async function authenticate(prev: string | undefined, formData: FormData) {
  try {
    await signIn('credentials', formData);
  } catch (e) {
    if (e instanceof AuthError) {
      return e.type === 'CredentialsSignin'
        ? 'Invalid email or password.'
        : 'Something went wrong.';
    }
    throw e; // lets the redirect through
  }
}

function parseJson(value: FormDataEntryValue | null): unknown {
  try {
    return JSON.parse(String(value ?? '[]'));
  } catch {
    return [];
  }
}

// Turn raw FormData into the plain object that MeetingFormSchema validates.
function readForm(formData: FormData) {
  const text = (key: string) => String(formData.get(key) ?? '');
  const hymn = (prefix: string) => ({
    number: text(`${prefix}Number`),
    title: text(`${prefix}Title`),
  });

  return {
    date: text('date'),
    meetingType: text('meetingType'),
    presiding: text('presiding'),
    conducting: text('conducting'),
    announcements: parseJson(formData.get('announcements')),
    openingHymn: hymn('openingHymn'),
    openingPrayer: text('openingPrayer'),
    wardBusiness: parseJson(formData.get('wardBusiness')),
    stakeBusiness: formData.get('stakeBusiness') === 'on',
    sacramentHymn: hymn('sacramentHymn'),
    speakers: parseJson(formData.get('speakers')),
    closingHymn: hymn('closingHymn'),
    closingPrayer: text('closingPrayer'),
  };
}

function toErrors(error: z.ZodError): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.');
    (errors[key] ??= []).push(issue.message);
  }
  return errors;
}

export async function createMeeting(
  prevState: State,
  formData: FormData
): Promise<State> {
  const raw = readForm(formData);
  const parsed = MeetingFormSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      message: 'Fix the errors below and try again.',
      errors: toErrors(parsed.error),
      values: raw,
    };
  }

  try {
    await dbCreateMeeting(parsed.data);
  } catch (error) {
    console.error('createMeeting failed:', error);
    throw new Error('We could not create the meeting. Please try again.');
  }

  // redirect() and notFound() work by throwing, so keep them outside try/catch.
  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function updateMeeting(
  id: number,
  prevState: State,
  formData: FormData
): Promise<State> {
  const raw = readForm(formData);
  const parsed = MeetingFormSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      message: 'Fix the errors below and try again.',
      errors: toErrors(parsed.error),
      values: raw,
    };
  }

  let updated;
  try {
    updated = await dbUpdateMeeting(id, { id, ...parsed.data });
  } catch (error) {
    console.error('updateMeeting failed:', error);
    throw new Error('We could not update the meeting. Please try again.');
  }

  if (!updated) {
    notFound();
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function deleteMeeting(id: number): Promise<void> {
  try {
    await dbDeleteMeeting(id);
  } catch (error) {
    console.error('deleteMeeting failed:', error);
    throw new Error('We could not delete the meeting. Please try again.');
  }

  revalidatePath('/meetings');
}