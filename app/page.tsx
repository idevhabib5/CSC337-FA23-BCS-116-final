import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <p className="label">CUI Islamabad · Room booking</p>
          <h1>
            Space to
            <br />
            think together.
          </h1>
          <p>
            Find a quiet desk or bring your study group. Reserve a room on
            campus in a few clicks.
          </p>
          <Link className="action" href="/resources">
            Explore rooms <ArrowRight size={19} />
          </Link>
        </div>
        <img
          src="/library.svg"
          alt="Sunlit campus study room overlooking the hills"
        />
      </section>
      <section className="quick">
        <h2>Find your space</h2>
        <form action="/resources">
          <Search />
          <input
            name="q"
            aria-label="Search rooms"
            placeholder="Room, building or equipment"
          />
          <button className="action">Search</button>
        </form>
      </section>
    </>
  );
}
