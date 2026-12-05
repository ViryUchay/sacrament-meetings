'use client';

import { useActionState } from 'react';
import { useSearchParams } from 'next/navigation';
import { authenticate } from '@/lib/actions';

export default function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('callbackUrl') || '/meetings';
  const [errorMessage, formAction, isPending] = useActionState(
    authenticate,
    undefined,
  );

  const inputClass =
    'w-full rounded-md border border-gray-400 bg-white px-3 py-2 text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600';

  return (
    <form action={formAction} className="mx-auto w-full max-w-sm space-y-4">
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          Email
        </label>
        <input id="email" name="email" type="email" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          className={inputClass}
        />
      </div>
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-60"
      >
        {isPending ? 'Signing in...' : 'Sign in'}
      </button>
      <p aria-live="polite" role="alert" className="text-sm text-red-600">
        {errorMessage}
      </p>
    </form>
  );
}