import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

export type User = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
};

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const rows = await sql`
    SELECT id, name, email, password_hash FROM users WHERE email = ${email}
  `;
  return rows[0] as User | undefined;
}