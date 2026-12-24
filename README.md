# Study Hall | Campus Resource Booking Service

**[Open the live application](https://campus337-hur.vercel.app)** · **[Read the final report (PDF, 14 pages)](FA23-BCS-116_CSC337_Final_Report.pdf)** · [Check service health](https://campus337-hur.vercel.app/api/health)

Study Hall lets students search 12 campus study rooms, reserve a time and track their bookings. Staff review requests and confirm reservations. PostgreSQL prevents two active bookings from overlapping in the same room.

**Habib Ur Rehman · FA23-BCS-116**  
CSC337 Advanced Web Technologies · Lab Final Term Exam · Variant 2, Study Rooms

## Demo accounts

[Sign in on Vercel](https://campus337-hur.vercel.app/login) with either shared exam account. Use sample data only. Sign out before switching roles.

| Role | Username | Password | What you can do |
| --- | --- | --- | --- |
| Student | `student1` | `pass1234` | Create bookings and view your reservations |
| Staff | `staff1` | `pass1234` | Review all bookings, confirm requests and complete finished reservations |

### Try the booking workflow

1. Search the [room catalogue](https://campus337-hur.vercel.app/resources) for **Library**. Open Cedar Room and select **Book this room**.
2. Sign in as a student. Choose a future date and time in Pakistan Standard Time (UTC+5). Submit the form and look for the pending booking.
3. Submit the same time again. The temporary row disappears and the form displays the API conflict message. The original booking stays in the list.
4. Sign out and sign in as staff. Confirm the pending request. Staff can mark it complete only after its end time.

## Screenshots

### Homepage

![Study Hall homepage with room search and featured rooms](evidence/home.png)

### Student dashboard

![Student booking form showing a time conflict beside the saved bookings](evidence/dashboard.png)

### Staff review

![Local staff queue with pending study room bookings and confirmation controls](evidence/queue.png)

The dashboard and staff screenshots use local test data. The live deployment has a separate database.

<details>
<summary>View the catalogue, mobile layout and booking states</summary>

#### Catalogue search

![Rooms filtered by Library](evidence/catalogue.png)

[Mobile catalogue](evidence/rooms-mobile.png) · [Loading bookings](evidence/loading.png) · [Retry after an error](evidence/retry.png) · [Optimistic booking before the API responds](evidence/optimistic.png)

</details>

## Architecture

| Area | Implementation |
| --- | --- |
| Frontend | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS and Untitled UI components |
| Rendering | Static homepage, dynamic server-rendered search, room detail pages revalidated every 60 seconds and interactive client forms |
| Authentication | NextAuth Credentials calls the login API. Middleware protects private routes and the server checks roles again. |
| Booking state | TanStack Query loads bookings, shows a provisional row during submission and removes it on failure. |
| Storage | A shared TypeScript catalogue provides room details. PostgreSQL stores bookings and enforces the overlap rule with an exclusion constraint. Adjacent time slots are allowed. |
| Operations | Vercel hosts the app and API. Pino logs requests with a correlation ID. The health probe checks API and database connectivity. |

[Page rendering decisions](DECISIONS.md) · [Database constraint](db.ts) · [Photo sources](PHOTOS.md) · [Untitled UI starter](https://github.com/untitleduico/untitledui-vite-starter-kit)

The room names and photographs are illustrative. The Untitled UI button and helper utilities come from the MIT-licensed starter.

## Run locally

Use Node.js 22, npm, Google Chrome for Playwright, and an empty PostgreSQL database. The database role needs permission to create the bookings table on first use.

```sh
git clone https://github.com/idevhabib5/CSC337-FA23-BCS-116-final.git
cd CSC337-FA23-BCS-116-final
npm ci
```

Create `.env.local` in the repository root. Replace the database credentials and generate a private secret with `openssl rand -hex 32`.

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/campus337final
NEXTAUTH_URL=http://localhost:3370
API_BASE_URL=http://localhost:3370/api/v1
NEXTAUTH_SECRET=REPLACE_WITH_A_RANDOM_SECRET
```

Run `npm run dev` and open [localhost on port 3370](http://localhost:3370). For a production build, run `npm run build` followed by `npm start`.

On Vercel, connect PostgreSQL and configure the four variables in project settings. Use the deployment origin for `NEXTAUTH_URL` and append `/api/v1` to that origin for `API_BASE_URL`. Keep secrets out of version control.

## Tests and monitoring

Run `npm test` against a separate local test database. The browser tests create persistent bookings. The recorded run passed three Jest tests and three Playwright tests covering validation, room cards, health failures, booking rollback, navigation and role permissions.

![Passing Jest and Playwright test output](evidence/tests.png)

[Full test output](evidence/tests.txt) · [Test source](tests/) · [Request logs](evidence/logs.txt)

To trace a local health check, run the following command with the server running.

```sh
curl -i -H "x-correlation-id: exam-FA23-BCS-116" http://localhost:3370/api/health
```

The response echoes the correlation ID. The endpoint returns HTTP 200 when the dependency is reachable and HTTP 503 when it is down. The JSON includes status, process uptime, a timestamp and the API dependency state.
