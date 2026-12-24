import Link from "next/link";
import { Room } from "./rooms";
export function Card({ r }: { r: Room }) {
  return (
    <Link className="card" href={"/resources/" + r.id}>
      <img src={"/room" + (Number(r.id) % 4) + ".svg"} alt="" />
      <h2>{r.name}</h2>
      <p>
        {r.location} · Floor {r.floor}
      </p>
      <strong>
        {r.seats} seats · {r.equipment}
      </strong>
    </Link>
  );
}
