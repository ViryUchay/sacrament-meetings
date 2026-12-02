'use client';

import { useActionState, useState } from 'react';
import type { SacramentMeeting, SpeakerItem } from '@/lib/types';
import { MEETING_TYPES, type State } from '@/lib/schemas';

type Props = {
  action: (prevState: State, formData: FormData) => Promise<State>;
  meeting?: SacramentMeeting;
};

type TextKey =
  | 'date'
  | 'presiding'
  | 'conducting'
  | 'openingPrayer'
  | 'closingPrayer';

type HymnKey = 'openingHymn' | 'sacramentHymn' | 'closingHymn';

const initialState: State = { message: null, errors: {} };

function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  return (
    <div id={id} aria-live="polite">
      {messages?.map((message) => (
        <p key={message} style={{ color: '#b91c1c', margin: '0.25rem 0' }}>
          {message}
        </p>
      ))}
    </div>
  );
}

export default function MeetingForm({ action, meeting }: Props) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const errors = state.errors ?? {};
  const submitted = state.values ?? {};

  // Rows are kept in state and submitted as hidden JSON inputs.
  const [announcements, setAnnouncements] = useState<string[]>(
    meeting?.announcements ?? []
  );
  const [wardBusiness, setWardBusiness] = useState<string[]>(
    meeting?.wardBusiness.map((item) => item.description) ?? []
  );
  const [speakers, setSpeakers] = useState<SpeakerItem[]>(
    meeting?.speakers ?? []
  );

  // Prefer what was just submitted, otherwise the saved meeting.
  const textValue = (key: TextKey): string => {
    const value = submitted[key];
    return typeof value === 'string' ? value : meeting?.[key] ?? '';
  };

  const meetingType =
    typeof submitted.meetingType === 'string'
      ? submitted.meetingType
      : meeting?.meetingType ?? 'regular';

  const stakeBusiness =
    typeof submitted.stakeBusiness === 'boolean'
      ? submitted.stakeBusiness
      : meeting?.stakeBusiness ?? false;

  const renderText = (id: TextKey, label: string, type = 'text') => (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        defaultValue={textValue(id)}
        aria-invalid={Boolean(errors[id])}
        aria-describedby={`${id}-error`}
      />
      <FieldError id={`${id}-error`} messages={errors[id]} />
    </div>
  );

  const renderHymn = (prefix: HymnKey, legend: string) => {
    const source = (submitted[prefix] ?? meeting?.[prefix]) as
      | { number?: unknown; title?: unknown }
      | undefined;

    return (
      <fieldset>
        <legend>{legend}</legend>

        <label htmlFor={`${prefix}Number`}>Hymn number</label>
        <input
          id={`${prefix}Number`}
          name={`${prefix}Number`}
          inputMode="numeric"
          defaultValue={String(source?.number ?? '')}
          aria-invalid={Boolean(errors[`${prefix}.number`])}
          aria-describedby={`${prefix}Number-error`}
        />
        <FieldError
          id={`${prefix}Number-error`}
          messages={errors[`${prefix}.number`]}
        />

        <label htmlFor={`${prefix}Title`}>Hymn title</label>
        <input
          id={`${prefix}Title`}
          name={`${prefix}Title`}
          defaultValue={String(source?.title ?? '')}
          aria-invalid={Boolean(errors[`${prefix}.title`])}
          aria-describedby={`${prefix}Title-error`}
        />
        <FieldError
          id={`${prefix}Title-error`}
          messages={errors[`${prefix}.title`]}
        />
      </fieldset>
    );
  };

  const renderStringList = (
    name: 'announcements' | 'wardBusiness',
    legend: string,
    itemLabel: string,
    items: string[],
    setItems: (items: string[]) => void,
    errorKey: (index: number) => string
  ) => (
    <fieldset>
      <legend>{legend}</legend>
      {items.map((item, index) => {
        const id = `${name}-${index}`;
        return (
          <div key={id}>
            <label htmlFor={id}>
              {itemLabel} {index + 1}
            </label>
            <input
              id={id}
              value={item}
              onChange={(event) =>
                setItems(
                  items.map((current, i) =>
                    i === index ? event.target.value : current
                  )
                )
              }
              aria-invalid={Boolean(errors[errorKey(index)])}
              aria-describedby={`${id}-error`}
            />
            <button
              type="button"
              onClick={() => setItems(items.filter((_, i) => i !== index))}
            >
              Remove {itemLabel.toLowerCase()} {index + 1}
            </button>
            <FieldError id={`${id}-error`} messages={errors[errorKey(index)]} />
          </div>
        );
      })}
      <button type="button" onClick={() => setItems([...items, ''])}>
        Add {itemLabel.toLowerCase()}
      </button>
    </fieldset>
  );

  return (
    <form action={formAction} noValidate>
      <div aria-live="polite">
        {state.message && (
          <p role="status" style={{ color: '#b91c1c' }}>
            {state.message}
          </p>
        )}
      </div>

      {renderText('date', 'Date', 'date')}

      <div>
        <label htmlFor="meetingType">Meeting type</label>
        <select
          id="meetingType"
          name="meetingType"
          defaultValue={meetingType}
          aria-invalid={Boolean(errors.meetingType)}
          aria-describedby="meetingType-error"
        >
          {MEETING_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <FieldError id="meetingType-error" messages={errors.meetingType} />
      </div>

      {renderText('presiding', 'Presiding')}
      {renderText('conducting', 'Conducting')}

      {renderStringList(
        'announcements',
        'Announcements',
        'Announcement',
        announcements,
        setAnnouncements,
        (i) => `announcements.${i}`
      )}
      <input
        type="hidden"
        name="announcements"
        value={JSON.stringify(announcements)}
      />

      {renderHymn('openingHymn', 'Opening hymn')}
      {renderText('openingPrayer', 'Opening prayer')}

      {renderStringList(
        'wardBusiness',
        'Ward business',
        'Ward business item',
        wardBusiness,
        setWardBusiness,
        (i) => `wardBusiness.${i}.description`
      )}
      <input
        type="hidden"
        name="wardBusiness"
        value={JSON.stringify(
          wardBusiness.map((description) => ({ description }))
        )}
      />

      <div>
        <input
          id="stakeBusiness"
          name="stakeBusiness"
          type="checkbox"
          defaultChecked={stakeBusiness}
        />
        <label htmlFor="stakeBusiness">Stake business</label>
      </div>

      {renderHymn('sacramentHymn', 'Sacrament hymn')}

      <fieldset>
        <legend>Speakers and musical numbers</legend>
        {speakers.map((speaker, index) => {
          const update = (patch: Partial<SpeakerItem>) =>
            setSpeakers(
              speakers.map((current, i) =>
                i === index ? { ...current, ...patch } : current
              )
            );

          return (
            <div key={index}>
              <label htmlFor={`speaker-type-${index}`}>Type</label>
              <select
                id={`speaker-type-${index}`}
                value={speaker.type}
                onChange={(event) =>
                  update({ type: event.target.value as SpeakerItem['type'] })
                }
              >
                <option value="speaker">Speaker</option>
                <option value="musical-number">Musical number</option>
              </select>

              <label htmlFor={`speaker-name-${index}`}>Name</label>
              <input
                id={`speaker-name-${index}`}
                value={speaker.name}
                onChange={(event) => update({ name: event.target.value })}
                aria-invalid={Boolean(errors[`speakers.${index}.name`])}
                aria-describedby={`speaker-name-${index}-error`}
              />
              <FieldError
                id={`speaker-name-${index}-error`}
                messages={errors[`speakers.${index}.name`]}
              />

              <label htmlFor={`speaker-topic-${index}`}>Topic</label>
              <input
                id={`speaker-topic-${index}`}
                value={speaker.topic}
                onChange={(event) => update({ topic: event.target.value })}
                aria-invalid={Boolean(errors[`speakers.${index}.topic`])}
                aria-describedby={`speaker-topic-${index}-error`}
              />
              <FieldError
                id={`speaker-topic-${index}-error`}
                messages={errors[`speakers.${index}.topic`]}
              />

              <button
                type="button"
                onClick={() =>
                  setSpeakers(speakers.filter((_, i) => i !== index))
                }
              >
                Remove speaker {index + 1}
              </button>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() =>
            setSpeakers([...speakers, { name: '', topic: '', type: 'speaker' }])
          }
        >
          Add speaker or musical number
        </button>
      </fieldset>
      <input type="hidden" name="speakers" value={JSON.stringify(speakers)} />

      {renderHymn('closingHymn', 'Closing hymn')}
      {renderText('closingPrayer', 'Closing prayer')}

      <button type="submit" disabled={isPending}>
        {isPending
          ? 'Saving…'
          : meeting
            ? 'Save changes'
            : 'Create meeting'}
      </button>
    </form>
  );
}