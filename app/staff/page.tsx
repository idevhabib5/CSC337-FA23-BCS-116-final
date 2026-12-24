import { getServerSession } from "next-auth";
import { options } from "@/auth";
import { redirect } from "next/navigation";
import { Bookings } from "@/client";
export default async function Staff() {
  const session = await getServerSession(options);
  if ((session?.user as any)?.role !== "staff") redirect("/login");
  return <Bookings staff />;
}
