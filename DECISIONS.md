# Rendering decisions

| Page | Strategy | Reason |
|---|---|---|
| / | SSG | Public introduction and search form are identical for everyone. |
| /resources | SSR, force-dynamic | The server applies search and page parameters on each request without caching results. |
| /resources/[id] | ISR, revalidate 60 seconds | Prebuild the twelve room pages and periodically regenerate details. Booking conflicts are always checked in PostgreSQL. |
| /login | Static shell and client form | NextAuth needs interactive credential submission. |
| /dashboard | Dynamic server page and Client Component | Read the selected room from the URL. TanStack Query loads private bookings and adds a temporary row while a mutation is pending. The row disappears on failure and a successful mutation refreshes the list. |
| /staff | Dynamic SSR and Client Component | Verify the role before rendering, then authorize every list and status request again. |
| Custom 404 | Static | Unknown rooms share the same recovery link. |

The catalogue is shared by Server Components and the public API. Booking times use PKT, stored as timestamptz. PostgreSQL excludes intersecting half-open time ranges for the same room, so adjacent slots are allowed. Staff confirm pending requests and complete confirmed bookings after they end.

