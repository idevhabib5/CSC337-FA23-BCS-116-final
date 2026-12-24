import Link from "next/link";
export default function Missing() {
  return (
    <>
      <p>404</p>
      <h1>Room not found</h1>
      <Link className="action" href="/resources">
        Browse rooms
      </Link>
    </>
  );
}
