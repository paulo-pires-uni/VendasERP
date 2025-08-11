import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@shared/schema';

const connectionString = import.meta.env.VITE_DATABASE_URL || 'postgresql://user:password@localhost:5432/db';

// For query purposes
const queryClient = postgres(connectionString);
export const db = drizzle(queryClient, { schema });

export type Database = typeof db;
