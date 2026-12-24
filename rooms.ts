export const rooms = [
  "Cedar",
  "Birch",
  "Willow",
  "Olive",
  "Maple",
  "Elm",
  "Ash",
  "Pine",
  "Oak",
  "Juniper",
  "Ivy",
  "Fern",
].map((name, i) => ({
  id: String(i + 1),
  name: name + " Room",
  location: ["Central Library", "Science Block", "Student Centre"][i % 3],
  floor: 1 + Math.floor(i / 3),
  seats: [6, 4, 8, 2][i % 4],
  equipment: ["Whiteboard", "Monitor", "Projector", "Reading lamps"][i % 4],
}));
export type Room = (typeof rooms)[number];
export type Booking = {
  id: number;
  room: string;
  starts: string;
  ends: string;
  status: string;
};
export const fmt = (s: string) =>
  new Date(s).toLocaleString("en-GB", {
    timeZone: "Asia/Karachi",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export function catalogue(q = "", page = 1, limit = 6) {
  const found = rooms.filter((r) =>
    Object.values(r).join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  return {
    data: found.slice((page - 1) * limit, page * limit),
    meta: {
      page,
      limit,
      total: found.length,
      totalPages: Math.ceil(found.length / limit),
    },
  };
}
