import { catalogue } from "@/rooms";
import { Card } from "@/card";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function List({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page } = await searchParams;
  const { data, meta } = catalogue(q, Math.max(1, parseInt(page || "1") || 1));
  return (
    <>
      <div className="sectionTitle catalogue">
        <h1>Study rooms</h1>
        <form className="search">
          <input
            aria-label="Search rooms"
            name="q"
            defaultValue={q}
            placeholder="Room, building or equipment"
          />
          <button className="action">Search</button>
        </form>
      </div>
      <p>{meta.total} rooms found</p>
      <section className="cards">
        {data.map((r) => (
          <Card key={r.id} r={r} />
        ))}
      </section>
      {!data.length && <Link href="/resources">View all rooms</Link>}
      <div className="pages">
        {Array.from({ length: meta.totalPages }, (_, i) => (
          <Link
            aria-current={meta.page === i + 1 ? "page" : undefined}
            key={i}
            href={"/resources?q=" + encodeURIComponent(q) + "&page=" + (i + 1)}
          >
            {i + 1}
          </Link>
        ))}
      </div>
    </>
  );
}
