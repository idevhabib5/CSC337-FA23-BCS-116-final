# Study Hall · CSC337

Habib Ur Rehman — FA23-BCS-116 · Variant 2

Next.js App Router, PostgreSQL, NextAuth, TanStack Query and Tailwind. The Untitled UI button and utility files come from the MIT-licensed [Vite starter](https://github.com/untitleduico/untitledui-vite-starter-kit). The illustrations and room catalogue are sample content.

## Local setup

Use Node 22+, Chrome and an empty PostgreSQL database. Run npm ci. Create .env.local with these settings, replacing placeholders.

```
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/campus337final
NEXTAUTH_URL=http://localhost:3370
API_BASE_URL=http://localhost:3370/api/v1
NEXTAUTH_SECRET=REPLACE_WITH_A_RANDOM_SECRET
```

Generate a secret with openssl rand -hex 32. The database role needs table creation rights on first use. Run npm run dev or npm run build followed by npm start. Open http://localhost:3370.

Use student1 or staff1 with pass1234. These shared exam identities are for demonstration only. Do not enter personal data. Use a separate test database for npm test because the browser test saves a booking.

## Verification

Run npm test for Jest and Playwright. See evidence for screenshots and logs. Send a health probe with curl -H "x-correlation-id: exam-FA23-BCS-116" http://localhost:3370/api/health. The API checks database connectivity. Set API_BASE_URL to an unreachable endpoint in an isolated local instance to check the 503 response.

On Vercel, connect PostgreSQL and set the same environment variables with the production origin. See [rendering decisions](DECISIONS.md).

