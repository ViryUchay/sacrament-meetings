'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { createMeeting, updateMeeting, type State } from '@/lib/actions';
import type { SacramentMeeting } from '@/lib/types';

interface MeetingFormProps {
  meeting?: SacramentMeeting;
}

const inputClass =
  'w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600 aria-[invalid=true]:border-red-600';
const labelClass = 'text-sm font-semibold text-slate-700';

// Always rendered, even when empty, so screen readers announce changes inside it.
function FieldErrors({ id, errors }: { id: string; errors?: string[] }) {
  return (
    <div id={id} aria-live="polite" className="text-sm text-red-700">
      {errors?.map((message) => <p key={message}>{message}</p>)}
    </div>
  );
}

interface FieldProps {
  label: string;
  name: string;
  defaultValue: string;
  errors?: string[];
  type?: string;
}

function Field({ label, name, defaultValue, errors, type = 'text' }: FieldProps) {
  const errorId = `${name}-error`;
  return (
    <div className="space-y-1">
      <label htmlFor={name} className={`block ${labelClass}`}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        className={inputClass}
        aria-describedby={errorId}
        aria-invalid={errors?.length ? true : undefined}
      />
      <FieldErrors id={errorId} errors={errors} />
    </div>
  );
}

interface TextAreaFieldProps {
  label: string;
  name: string;
  rows: number;
  defaultValue: string;
  errors?: string[];
  placeholder?: string;
}

function TextAreaField({ label, name, rows, defaultValue, errors, placeholder }: TextAreaFieldProps) {
  const errorId = `${name}-error`;
  return (
    <div className="space-y-1">
      <label htmlFor={name} className={`block ${labelClass}`}>{label}</label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className={inputClass}
        aria-describedby={errorId}
        aria-invalid={errors?.length ? true : undefined}
      />
      <FieldErrors id={errorId} errors={errors} />
    </div>
  );
}

export default function MeetingForm({ meeting }: MeetingFormProps) {
  const initialState: State = { message: null, errors: {} };
  const action = meeting ? updateMeeting.bind(null, meeting.id) : createMeeting;
  const [state, formAction, isPending] = useActionState(action, initialState);

  // After a failed submit, show what the user typed; otherwise use saved/default values.
  const value = (name: string, fallback: string) => state.values?.[name] ?? fallback;
  const errors = state.errors ?? {};

  return (
    <form
      action={formAction}
      noValidate
      className="space-y-6 rounded-xl border border-amber-200 bg-white p-6 shadow-sm"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Meeting date" name="date" type="date"
          defaultValue={value('date', meeting?.date || '2026-11-15')} errors={errors.date} />

        <div className="space-y-1">
          <label htmlFor="meetingType" className={`block ${labelClass}`}>Meeting type</label>
          <select
            id="meetingType"
            name="meetingType"
            defaultValue={value('meetingType', meeting?.meetingType || 'regular')}
            className={inputClass}
            aria-describedby="meetingType-error"
            aria-invalid={errors.meetingType?.length ? true : undefined}
          >
            <option value="regular">Regular</option>
            <option value="testimony">Testimony</option>
            <option value="stake">Stake</option>
            <option value="general">General</option>
          </select>
          <FieldErrors id="meetingType-error" errors={errors.meetingType} />
        </div>

        <Field label="Presiding" name="presiding"
          defaultValue={value('presiding', meeting?.presiding || '')} errors={errors.presiding} />
        <Field label="Conducting" name="conducting"
          defaultValue={value('conducting', meeting?.conducting || '')} errors={errors.conducting} />

        <Field label="Opening hymn number" name="openingHymnNumber" type="number"
          defaultValue={value('openingHymnNumber', String(meeting?.openingHymn.number ?? 2))}
          errors={errors.openingHymnNumber} />
        <Field label="Opening hymn title" name="openingHymnTitle"
          defaultValue={value('openingHymnTitle', meeting?.openingHymn.title || '')}
          errors={errors.openingHymnTitle} />
        <Field label="Opening prayer" name="openingPrayer"
          defaultValue={value('openingPrayer', meeting?.openingPrayer || '')}
          errors={errors.openingPrayer} />

        <Field label="Sacrament hymn number" name="sacramentHymnNumber" type="number"
          defaultValue={value('sacramentHymnNumber', String(meeting?.sacramentHymn.number ?? 169))}
          errors={errors.sacramentHymnNumber} />
        <Field label="Sacrament hymn title" name="sacramentHymnTitle"
          defaultValue={value('sacramentHymnTitle', meeting?.sacramentHymn.title || '')}
          errors={errors.sacramentHymnTitle} />

        <Field label="Closing hymn number" name="closingHymnNumber" type="number"
          defaultValue={value('closingHymnNumber', String(meeting?.closingHymn.number ?? 30))}
          errors={errors.closingHymnNumber} />
        <Field label="Closing hymn title" name="closingHymnTitle"
          defaultValue={value('closingHymnTitle', meeting?.closingHymn.title || '')}
          errors={errors.closingHymnTitle} />
        <Field label="Closing prayer" name="closingPrayer"
          defaultValue={value('closingPrayer', meeting?.closingPrayer || '')}
          errors={errors.closingPrayer} />
      </div>

      <TextAreaField label="Announcements (one per line)" name="announcements" rows={3}
        defaultValue={value('announcements', meeting?.announcements?.join('\n') || '')}
        errors={errors.announcements} />

      <TextAreaField label="Ward business (one item per line)" name="wardBusiness" rows={3}
        defaultValue={value('wardBusiness', meeting?.wardBusiness.map((i) => i.description).join('\n') || '')}
        errors={errors.wardBusiness} />

      <div className="flex items-center gap-3">
        <input
          id="stakeBusiness"
          type="checkbox"
          name="stakeBusiness"
          defaultChecked={state.values ? state.values.stakeBusiness === 'on' : meeting?.stakeBusiness || false}
          className="h-4 w-4"
        />
        <label htmlFor="stakeBusiness" className={labelClass}>Include stake business</label>
      </div>

      <TextAreaField
        label="Speakers and musical numbers (Name | Topic | speaker or musical-number, one per line)"
        name="speakers"
        rows={5}
        placeholder={'Brother John | Faith in Jesus Christ | speaker\nWard Choir | Musical Selection | musical-number'}
        defaultValue={value('speakers', meeting?.speakers.map((s) => `${s.name} | ${s.topic} | ${s.type}`).join('\n') || '')}
        errors={errors.speakers}
      />

      <div aria-live="polite">
        {state.message && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.message}</p>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-amber-800 px-6 py-3 font-semibold text-white hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Saving...' : meeting ? 'Update Meeting' : 'Save Meeting'}
        </button>
        <Link href="/meetings" className="text-amber-900 underline">Cancel</Link>
      </div>
    </form>
  );
}