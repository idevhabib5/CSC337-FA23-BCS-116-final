import { NextRequest } from "next/server";
import { getToken, decode, encode } from "next-auth/jwt";
import { db, init } from "@/db";
import { catalogue, rooms } from "@/rooms";
import { logged } from "@/log";
const fail = (status: number, message: string) =>
  Response.json({ message }, { status });
async function handle(req: NextRequest) {
  return logged(req, async () => {
    const path = req.nextUrl.pathname.slice(8),
      method = req.method;
    const body = method === "GET" ? {} : await req.json().catch(() => null);
    if (!body) return fail(422, "Invalid request");
    const secret = process.env.NEXTAUTH_SECRET!;
    if (path === "auth/login" && method === "POST") {
      const { username, password } = body;
      if (!["student1", "staff1"].includes(username) || password !== "pass1234")
        return fail(401, "Invalid credentials");
      const user = {
        id: username,
        name: username,
        role: username === "student1" ? "student" : "staff",
      };
      return Response.json({
        user,
        accessToken: await encode({ secret, token: user, maxAge: 3600 }),
      });
    }
    if (method === "GET" && path === "resources") {
      await db.query("select 1");
      const q = req.nextUrl.searchParams;
      return Response.json(
        catalogue(
          q.get("q") || "",
          Math.max(1, parseInt(q.get("page")!) || 1),
          Math.min(100, Math.max(1, parseInt(q.get("limit")!) || 6)),
        ),
      );
    }
    if (method === "GET" && path.startsWith("resources/")) {
      const r = rooms.find((r) => r.id === path.slice(10));
      return r ? Response.json(r) : fail(404, "Room not found");
    }
    const auth = req.headers.get("authorization");
    const user = auth
      ? await decode({ secret, token: auth.replace(/^Bearer /, "") }).catch(
          () => null,
        )
      : await getToken({ req });
    if (!user) return fail(401, "Sign in first");
    if (
      !auth &&
      method !== "GET" &&
      req.headers.get("origin") !== new URL(process.env.NEXTAUTH_URL!).origin
    )
      return fail(403, "Invalid origin");
    const staff = user.role === "staff";
    if (!staff && user.role !== "student") return fail(403, "Access denied");
    await init();
    if (method === "GET" && path === (staff ? "bookings" : "bookings/mine")) {
      const data = staff
        ? await db.query("select * from bookings order by id desc")
        : await db.query(
            "select * from bookings where student=$1 order by id desc",
            [user.name],
          );
      return Response.json(data.rows);
    }
    if (!staff && method === "POST" && path === "bookings") {
      const room = String(body.resourceId),
        start = new Date(body.startTime),
        end = new Date(body.endTime);
      if (
        !rooms.some((r) => r.id === room) ||
        !(start.getTime() > Date.now() && end > start)
      )
        return fail(
          422,
          "Choose a room and a future time with the end after the start.",
        );
      try {
        return Response.json(
          (
            await db.query(
              "insert into bookings(student,room,starts,ends) values($1,$2,$3,$4) returning *",
              [user.name, room, start, end],
            )
          ).rows[0],
          { status: 201 },
        );
      } catch (e) {
        if ((e as any).code === "23P01")
          return fail(
            409,
            "This room is already booked during that time. Choose another time slot.",
          );
        throw e;
      }
    }
    if (staff && method === "PATCH" && /^bookings\/\d+\/status$/.test(path)) {
      const row = await db.query(
        "update bookings set status=$1 where id=$2 and ((status='Pending' and $1='Confirmed') or (status='Confirmed' and $1='Completed' and ends<=now())) returning *",
        [body.status, path.split("/")[1]],
      );
      return row.rowCount
        ? Response.json(row.rows[0])
        : fail(
            422,
            "Invalid status change. Complete a booking only after it ends.",
          );
    }
    return fail(403, "Access denied");
  });
}
export { handle as GET, handle as POST, handle as PATCH };
