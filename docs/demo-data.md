# Demo data (complete test of the app)

The demo data is created at backend start-up only when **`SEED_DEMO=true`**, `NODE_ENV` is not `production` and the database has **no events**. `docker-compose.debug.yml` sets `SEED_DEMO=true`.

To load it on a dev database that already has data, start from an empty database (for example, remove the Postgres volume of the dev stack). This deletes all the dev data.

## Local demo stack (keeps your dev data)

`docker-compose.demo.yml` is a separate local stack: its own project (`mss-demo`), database and volumes. It does not touch the dev stack and needs no `.env`.

On Windows: `.\start.demo.ps1` (start), `.\start.demo.ps1 -Reset` (load the demo data again from scratch), `.\start.demo.ps1 -Stop`. Other systems:

```bash
docker compose -f docker-compose.demo.yml up -d     # app on http://localhost:5174, Postgres on 127.0.0.1:5433
docker compose -f docker-compose.demo.yml down -v   # deletes the demo data; the next "up" loads it again
```

- The schema comes from `drizzle-kit push`. The data comes from `docker/postgres/demo/populate_demo.sql`, loaded once on an empty database by `load-demo.sh`.
- At load time every date moves forward by the days passed since the file was generated, so the scenario below is always "today".
- The secrets in the file are fixed demo values and every port is on `127.0.0.1`. Never use it on a server.
- After a schema or seed change, regenerate the file from a database seeded with `SEED_DEMO=true`:
  `PGHOST=… PGUSER=… PGPASSWORD=… bash docker/postgres/demo/generate.sh <database> > docker/postgres/demo/populate_demo.sql`

## Accounts

| Role | Email | Password |
|---|---|---|
| admin | `admin@contest.it` | `Admin123!` |
| judge | `judge@contest.it` | `Judge123!` |
| participant | `user1@contest.it`, `user2@contest.it` | `User123!` |
| manager | `manager@contest.it` | `Demo123!` |
| staff (desk) | `staff@contest.it` | `Demo123!` |
| jury president | `president@contest.it` | `Demo123!` |
| judges | `judge2@contest.it`, `judge3@contest.it`, `judge4@contest.it` (stand-in) | `Demo123!` |
| participants | `user3@contest.it` … `user10@contest.it` (`user9`, `user10`: Juniors) | `Demo123!` |

## What the data contains

**Event "Concorso Miniature <year>"**: under way, enrollment closed yesterday.
- 19 models in 7 classes: Juniors, Historical and Fantasy (Standard and Masters), Storytelling, Out Of Competition.
- Every model has its registration. Participants are checked in, except `user5`, who is absent.
- One model is marked *missing* (Ussaro napoleonico).
- One model has coauthors (Demone degli abissi, team code `<n>T1`).
- Jury: `judge`, `judge2` and `judge3` judge the whole event. `judge4` is the stand-in on Historical Painting Masters.
- Medal brackets on a 0-12 total: Gold 11-12, Silver 9-10, Bronze 7-8, Highly Commended 4-6.
- The 5 Juniors, Historical and Fantasy classes are **closed**, with frozen medals. Historical Masters has discordant votes (Vichingo a Lindisfarne), for the award review.
- **Storytelling is open**: `judge` and `judge2` voted, `judge3` did not. Signing in as `judge3` lets you finish the judging; the class then closes by itself.
- Special awards: the MSS catalogue. *Best Of Show* is assigned to one model, *Best Of Painter* to a whole display and *Best Of Standard* to one model. The other awards can still be assigned.
- 2 special mentions, 2 sponsors, payments from `user1` and `user6`.
- One modification request is pending (from `judge2`, Elfo ranger).

**Event "Concorso Pittura <year+1>"**: enrollment open for 60 days, 3 models enrolled, nobody checked in.

**Previous results**:
- `user1` won Gold at Standard last year. Choosing Standard shows the level-up warning.
- `user3` won Silver at Standard last year.

## Suggested test path

1. `admin` → **Awards ceremony** → first event → *Start ceremony*: 5 classes and the special awards.
2. `judge3` → **Judge** → Storytelling: vote the 2 models, then complete. The class closes.
3. `manager` → **Statistics** and **Admin → Awards**: discordant votes, review and override.
4. `staff` → **Check-in**: second event, check in `user1`.
5. `user1` → **Models**: create a model in the second event, see the enrollment, the fee and the level-up warning on Standard.
6. `president` → **Statistics**: no e-mails of the exhibitors; the president does not vote.
