import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  pages: { signIn: '/login' },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const p = nextUrl.pathname;
      const isProtected =
        p === '/meetings/new' || /^\/meetings\/[^/]+\/edit$/.test(p);
      return isProtected ? !!auth?.user : true; // false → redirect to /login
    },
  },
  providers: [],
} satisfies NextAuthConfig;