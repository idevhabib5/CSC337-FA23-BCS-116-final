import { ArrowUpRight, Users } from "lucide-react";
import Link from "next/link";
import { Room } from "./rooms";
export function Card({ r }: { r: Room }) {
  return (
    <Link className="card" href={"/resources/" + r.id}>
      <div className="frame">
        <img loading="lazy" src={"/room" + r.id + ".jpg"} alt="" />
      </div>
      <h2>
        {r.name}
        <ArrowUpRight size={22} />
      </h2>
      <p>
        {r.location} · Floor {r.floor}
      </p>
      <strong>
        <Users size={17} />
        {r.seats} seats · {r.equipment}
      </strong>
    </Link>
  );
}
