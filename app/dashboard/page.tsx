import { Bookings } from "@/client";
export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  return <Bookings room={(await searchParams).room} />;
}
