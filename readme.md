# Lokaverkefni – Tix API

RESTful API fyrir miðasölukerfi. API-ið er prófað með Postman og með Vitest + Supertest.

## Tækni
- Node.js + Express (TypeScript)
- PostgreSQL
- pg-promise (raw SQL)
- Zod (input validation)
- bcrypt (lykilorðahössun)
- JWT (auðkenning)
- Vitest + Supertest (prófanir)

## Uppsetning

### 1) Setja upp umhverfi
1. Keyrðu:
   ```bash
   npm install
   ```
2. Afritaðu `.env.example` í `.env` og fylltu út:
   - `PG*` breytur fyrir Postgres
   - `JWT_SECRET` (random strengur)

### 2) Búa til gagnagrunn
Búðu til gagnagrunn (t.d. `tix`) í pgAdmin og keyrðu SQL skrár:
- `src/db/schema.sql`
- `src/db/seed_dev.sql` (valfrjálst – setur inn demo gögn)

Ath.: `seed_dev.sql` notar `NOW()` þannig að viðburðir verða sjálfkrafa fram í tímann.

### 3) Keyra verkefni
- Þróun:
  ```bash
  npm run dev
  ```
- Build:
  ```bash
  npm run build
  ```
- Keyra build:
  ```bash
  npm start
  ```

## Prófanir
Prófanir nota raunverulegan Postgres gagnagrunn.

1. Búðu til test gagnagrunn (t.d. `tix_test`).
2. Settu `PGDATABASE_TEST=tix_test` í `.env`.
3. Keyrðu:
   ```bash
   npm test
   ```

Prófanir keyra `schema.sql` og `seed_dev.sql` sjálfkrafa í setup (endurstillir gögn).

## Auðkenning
Flestar aðgerðir á bókunum og notanda prófíl krefjast JWT.

1. Skráðu notanda: `POST /api/auth/register`
2. Innskráning: `POST /api/auth/login` -> skilar `token`
3. Settu header:
   - `Authorization: Bearer <token>`

## Endapunktar

### Status
- `GET /api/status`
  - Skilar `{ status: "ok" }`

### Auth
- `POST /api/auth/register`
  - Body:
    ```json
    { "name": "Jon", "email": "jon@example.com", "password": "password123" }
    ```
- `POST /api/auth/login`
  - Body:
    ```json
    { "email": "jon@example.com", "password": "password123" }
    ```
  - Skilar JWT token.

### Events (Gestur)
- `GET /api/events`
  - Síun (UC1):
    - `categoryId` (number)
    - `venueId` (number)
    - `city` (string)
    - `from` (ISO date/time)
    - `to` (ISO date/time)
  - Röðun (UC1):
    - `sort=date|price|popularity`
  - Dæmi:
    - `/api/events?categoryId=1&sort=popularity`

- `GET /api/events/:id` (UC2)
  - Skilar upplýsingum um viðburð + venue + category og miða/framboð.

### Venues (Gestur)
- `GET /api/venues/:id` (UC3)
  - Skilar upplýsingum um stað og væntanlega viðburði á staðnum.

### Bookings (Auðkenndur notandi)
- `POST /api/bookings` (UC6)
  - Auth: required
  - Body:
    ```json
    { "event_id": 1, "quantity": 2 }
    ```
  - Lógík:
    - Ekki hægt að bóka liðna viðburði
    - Ekki hægt að bóka fleiri miða en eru tiltækir

- `GET /api/bookings/me` (UC7)
  - Auth: required
  - Skilar bókunarsögu notanda.

- `POST /api/bookings/:id/cancel` (UC8)
  - Auth: required
  - Lógík:
    - Aðeins hægt að afpanta ef meira en 24 klst. eru í viðburð
    - Afpöntun skilar miðum aftur í framboð

### Users (Auðkenndur notandi)
- `GET /api/users/me` (UC9)
- `PUT /api/users/me` (UC9)
  - Body (bæði optional):
    ```json
    { "name": "Nýtt nafn", "email": "new@example.com" }
    ```
- `PUT /api/users/me/password` (UC9)
  - Body:
    ```json
    { "oldPassword": "password123", "newPassword": "newpassword123" }
    ```
  - Ath.: `newPassword` má ekki vera sama og gamla lykilorðið.

- `DELETE /api/users/me` (UC10)
  - Auth: required
  - Hættir við allar framtíðarbókanir, skilar miðum og eyðir notanda.

## Villumeðhöndlun
- Zod validation errors -> `400` með `error` og `details`
- Aðrar villur -> `500` með almennu skilaboði

