# DreamMore Attendance — API Reference

Base URL: `http://localhost:4000/api`

All authenticated routes require `Authorization: Bearer <token>`.

## Auth

| Method | Path | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/auth/register` | — | `{ name, job, phone, email, password }` | Create a user account, returns `{ token, user }` |
| POST | `/auth/login` | — | `{ email, password }` | Log in, returns `{ token, user }` |
| GET | `/auth/me` | ✓ | — | Get the current logged-in user |

## Events

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/events` | ✓ | List all events |
| GET | `/events/mine` | ✓ | List the current user's enrollments with attendance progress |
| GET | `/events/:id` | ✓ | Get one event |
| POST | `/events/:id/enroll` | ✓ | Apply/register to an event |
| POST | `/events` | ✓ admin | Create an event — `{ title, description, date, requiredAttendance }` |
| PATCH | `/events/:id` | ✓ admin | Update an event (any subset of the above fields, plus `isActive`) |
| DELETE | `/events/:id` | ✓ admin | Delete an event (cascades enrollments/attendance/certificates) |
| GET | `/events/:id/roster` | ✓ admin | Full roster for an event: enrollees + attendance counts + certificate eligibility |

## Attendance

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/attendance/:id/mark` | ✓ | Mark today's attendance for event `:id` — `{ signature: "data:image/png;base64,..." }`. One per user per event per calendar day. Auto-issues a certificate if this submission reaches the event's required count. |
| GET | `/attendance/:id/mine` | ✓ | List the current user's attendance records for event `:id` |

## Certificates

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/certificates/mine` | ✓ | List the current user's certificates |
| GET | `/certificates/:id` | ✓ | Get one certificate (owner or admin only) |
| GET | `/certificates/verify/:code` | — public | Verify a certificate by its code, e.g. `DM-2026-7F3K9Q` |
| GET | `/certificates/all` | ✓ admin | List every certificate issued |

## Admin

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/admin/stats` | ✓ admin | Dashboard counts + 10 most recent attendance marks |
| GET | `/admin/users` | ✓ admin | List every registered user with their activity counts |

---

## Example: full happy-path flow with curl

```bash
# 1. Register a user
curl -s -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Abebe Kebede","job":"Developer","phone":"0911223344","email":"abebe@example.com","password":"secret123"}'
# → { "token": "...", "user": {...} }

TOKEN="paste-token-here"

# 2. Log in as admin and create an event
ADMIN_TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dreammore.et","password":"ChangeMe123!"}' | jq -r .token)

EVENT_ID=$(curl -s -X POST http://localhost:4000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"title":"Digital Skills Bootcamp","description":"5-day intro to web development","date":"2026-07-01","requiredAttendance":5}' | jq -r .event.id)

# 3. User applies to the event
curl -s -X POST http://localhost:4000/api/events/$EVENT_ID/enroll \
  -H "Authorization: Bearer $TOKEN"

# 4. User marks attendance (repeat on 5 different days to trigger a certificate)
curl -s -X POST http://localhost:4000/api/attendance/$EVENT_ID/mark \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"signature":"data:image/png;base64,iVBORw0KGgo..."}'
```
