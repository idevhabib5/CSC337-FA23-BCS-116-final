import { rooms } from "@/rooms";
import Link from "next/link";
import { notFound } from "next/navigation";
export const revalidate = 60;
export const generateStaticParams = () => rooms.map(({ id }) => ({ id }));
export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    r = rooms.find((r) => r.id === id);
  if (!r) notFound();
  return (
    <>
      <Link href="/resources">← All rooms</Link>
      <section className="detail">
        <img src={"/room" + (Number(id) % 4) + ".svg"} alt="" />
        <div>
          <p>
            {r.location} · Floor {r.floor}
          </p>
          <h1>{r.name}</h1>
          <p>
            {r.seats} seats · {r.equipment}
          </p>
          <Link className="action" href={"/dashboard?room=" + id}>
            Book this room
          </Link>
        </div>
      </section>
    </>
  );
}
