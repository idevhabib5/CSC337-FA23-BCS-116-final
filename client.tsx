"use client";
import { useState, useEffect, FormEvent } from "react";
import { getSession, signIn, signOut } from "next-auth/react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
  useMutation,
} from "@tanstack/react-query";
import { rooms, Booking, fmt } from "./rooms";
import { Button } from "./button";
import Link from "next/link";
export function Account() {
  const [user, set] = useState<any>();
  useEffect(() => {
    getSession().then((s) => set(s?.user));
  }, []);
  return user ? (
    <button onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button>
  ) : (
    <Link href="/login">Sign in</Link>
  );
}
export function Login() {
  const [msg, set] = useState("");
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    set("Signing in…");
    const r = await signIn("credentials", {
      ...Object.fromEntries(new FormData(e.currentTarget)),
      redirect: false,
    });
    if (!r?.ok || r.error) return set("Check your username and password.");
    location.assign(
      new URLSearchParams(location.search).get("room")
        ? "/dashboard?room=" + new URLSearchParams(location.search).get("room")
        : "/dashboard",
    );
  }
  return (
    <form className="panel login" onSubmit={login}>
      <h1>Sign in</h1>
      <label>
        Username
        <input name="username" autoComplete="username" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <Button className="action" type="submit">
        Sign in
      </Button>
      <span role="status">{msg}</span>
      <small>
        Demo accounts · student1 or staff1
        <br />
        Password · pass1234
      </small>
    </form>
  );
}
type Props = { room?: string; staff?: boolean };
export function Bookings(p: Props) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Board {...p} />
    </QueryClientProvider>
  );
}
async function request(path: string, body?: unknown, method = "POST") {
  const res = await fetch(
    "/api/v1/bookings" + path,
    body
      ? {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await res.json();
  if (!res.ok) throw Error(data.message);
  return data;
}
export function BookingForm({
  room,
  save,
  busy,
  error,
}: {
  room?: string;
  save: (b: any) => void;
  busy: boolean;
  error?: string;
}) {
  const [message, set] = useState("");
  return (
    <form
      className="panel"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const { resourceId, date, start, end } = Object.fromEntries(
          new FormData(e.currentTarget),
        );
        if (!resourceId || !date || !start || !end || start >= end)
          return set("Choose a room, date and valid start and end times.");
        set("");
        save({
          resourceId,
          startTime: date + "T" + start + ":00+05:00",
          endTime: date + "T" + end + ":00+05:00",
        });
      }}
    >
      <h2>New booking</h2>
      <label>
        Room
        <select name="resourceId" defaultValue={room || ""}>
          <option value="">Choose a room</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} · {r.seats} seats
            </option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input type="date" name="date" />
      </label>
      <div className="pair">
        <label>
          Start
          <input type="time" name="start" />
        </label>
        <label>
          End
          <input type="time" name="end" />
        </label>
      </div>
      <small>All times in Pakistan (PKT)</small>
      {(message || error) && <p role="alert">{message || error}</p>}
      <Button className="action" type="submit" isDisabled={busy}>
        Book room
      </Button>
    </form>
  );
}
function Board({ room, staff }: Props) {
  const cache = useQueryClient();
  const queryKey = ["bookings", !!staff];
  const q = useQuery<Booking[]>({
    queryKey,
    queryFn: () => request(staff ? "" : "/mine"),
    retry: 1,
  });
  const m = useMutation({
    mutationFn: (b: any) =>
      staff
        ? request(
            "/" + b.id + "/status",
            { status: b.status === "Pending" ? "Confirmed" : "Completed" },
            "PATCH",
          )
        : request("", b),
    onSuccess: (saved: Booking) => {
      cache.setQueryData<Booking[]>(queryKey, (old = []) => [
        saved,
        ...old.filter((item) => item.id !== saved.id),
      ]);
      void cache.invalidateQueries({ queryKey });
    },
  });
  const list = q.data || [];
  const pending = !staff && m.isPending;
  const visible: Booking[] = pending
    ? [
        {
          id: -1,
          room: m.variables.resourceId,
          starts: m.variables.startTime,
          ends: m.variables.endTime,
          status: "Saving…",
        },
        ...list,
      ]
    : list;
  return (
    <>
      <h1>{staff ? "Staff bookings" : "My bookings"}</h1>
      <section className={staff ? "" : "board"}>
        {!staff && (
          <BookingForm
            room={room}
            save={m.mutate}
            busy={m.isPending}
            error={m.error?.message}
          />
        )}
        <div>
          {staff && m.error && <p role="alert">{m.error.message}</p>}
          {q.isLoading ? (
            <p>Loading bookings…</p>
          ) : q.isError ? (
            <button onClick={() => q.refetch()}>
              Could not load bookings. Retry
            </button>
          ) : (
            !visible.length && (
              <div className="empty">
                <img src="/shelves.jpg" alt="" />
                <h2>No bookings yet.</h2>
                <p>
                  {staff
                    ? "Student requests will appear here for review."
                    : "Choose a room and a time to make your first booking."}
                </p>
              </div>
            )
          )}
          {visible.map((b) => (
            <article key={b.id} data-booking-id={b.id}>
              <img src={"/room" + b.room + ".jpg"} alt="" />
              <div>
                <h2>{rooms.find((r) => r.id === b.room)?.name}</h2>
                <p>
                  {fmt(b.starts)} – {fmt(b.ends).slice(-5)} PKT
                </p>
              </div>
              <strong>{b.status}</strong>
              {staff && b.status !== "Completed" && (
                <button
                  className="action"
                  disabled={m.isPending}
                  onClick={() => m.mutate(b)}
                >
                  {b.status === "Pending" ? "Confirm" : "Complete"}
                </button>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
