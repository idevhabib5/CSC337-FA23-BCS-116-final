import { Pool } from "pg";
const g = globalThis as typeof globalThis & {
  pool?: Pool;
  ready?: Promise<unknown>;
};
export const db = (g.pool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 4,
  connectionTimeoutMillis: 4000,
}));
export async function init() {
  await (g.ready ??= db
    .query(
      `CREATE TABLE IF NOT EXISTS bookings(
 id serial primary key, student text not null,room text not null,starts timestamptz not null,ends timestamptz not null,status text default 'Pending',
 exclude using gist (int4range(room::int,room::int,'[]') with &&,tstzrange(starts,ends,'[)') with &&) where(status in ('Pending','Confirmed'))
 )`,
    )
    .catch((e) => {
      g.ready = undefined;
      throw e;
    }));
}
