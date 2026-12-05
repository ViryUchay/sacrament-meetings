import { Suspense } from 'react';
import type { Metadata } from 'next';
import LoginForm from './login-form';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Bishopric sign in to manage the sacrament meeting schedule.',
};

export default function LoginPage() {
  return (
   <main className="px-4 py-10">
  <h1 className="mb-6 text-center text-2xl font-semibold">Bishopric Sign In</h1>
  <Suspense fallback={null}>
    <LoginForm />
  </Suspense>
</main>
  );
}