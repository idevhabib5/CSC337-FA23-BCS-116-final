import Link from "next/link";
import { ArrowRight, Search, MapPin } from "lucide-react";
import { rooms } from "@/rooms";
import { Card } from "@/card";
export default function Home() {
  return (
    <>
      <section className="welcome">
        <img
          src="/study.jpg"
          fetchPriority="high"
          alt="Students working together in a library"
        />
        <div>
          <span className="campus">
            <MapPin size={17} /> CUI Islamabad
          </span>
          <h1>
            Find your
            <br />
            study space.
          </h1>
          <p>Book a quiet spot for two or a room for the whole group.</p>
          <form className="search" action="/resources">
            <Search size={20} />
            <input
              aria-label="Search rooms"
              name="q"
              placeholder="Room, building or equipment"
            />
            <button className="action">Search</button>
          </form>
        </div>
      </section>
      <div className="sectionTitle">
        <h2>Explore study rooms</h2>
        <Link href="/resources">
          View all {rooms.length} <ArrowRight size={18} />
        </Link>
      </div>
      <section className="cards">
        {rooms.slice(0, 3).map((r) => (
          <Card key={r.id} r={r} />
        ))}
      </section>
    </>
  );
}
