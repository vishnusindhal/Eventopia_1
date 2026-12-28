# Eventopia

Eventopia is a simple event discovery and management platform for college events (IITs, NITs, IIITs and others). It provides a React + Vite frontend and an Express + MongoDB backend. Users can sign up, submit events, register for events, and admins can approve or reject submitted events.

<!-- NOTE: Upload screenshots to the `images/` folder and replace the placeholders below -->

## Screenshots



![Homepage ](images/home.png)
![Event details ](images/allEvent.png)

## Features

- User authentication (register / login)
![User login](images/loginU.png)
![Admin login](images/loginA.png)

- Submit and manage events (create, update, delete)
![Submit Event](images/submitE.png)

- Browse events by college or institution type (IIT / NIT / IIIT)
- Admin approval workflow for submitted events
- Register / unregister for events
- Unified User Profile (Manage personal info, submitted events, and registrations)
![User Profile](images/Profile.png)
- **Following & Alerts System:** Follow specific institutes or categories to receive real-time in-app notifications and email alerts when new events are approved.
- **Capacity-safe registration:** Organizers can set an optional maximum capacity; MongoDB atomically allocates seats and prevents duplicate or over-capacity registrations.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express
- Database: MongoDB (Mongoose)
- Authentication: JSON Web Tokens (JWT)

## Repo Structure (important files)

- `backend/` - Express API
	- `server.js` - App entrypoint
	- `routes/` - Express route modules (`auth`, `events`, `users`)
	- `controllers/` - Route handlers and business logic
	- `models/` - Mongoose models (`User`, `Event`)
	- `services/` - Business services (`emailService`, `notificationService`, `cacheService`, `cronService`, `socketService`)
	- `middleware/` - Express middleware (`cacheMiddleware`, `rateLimiter`, `auth`)
	- `kafka/` - Kafka producer/consumer infrastructure
		- `producers/` - Event and registration topic producers
		- `consumers/` - Email, notification, and analytics consumer workers
	- `config/` - Database and Redis configuration
- `frontend/` - React + Vite application
	- `src/` - React sources (components, pages, services)
- `nginx/` - Nginx reverse proxy gateway configuration
- `images/` - Add screenshots and other assets here
- `.ai/` - AI Knowledge Base (decision log, progress, changelog)

## Prerequisites

- Node.js (v16+ recommended)
- npm (comes with Node.js)
- MongoDB instance (local or hosted e.g., MongoDB Atlas)

## Environment Variables

Create a `.env` file inside `backend/` with these variables (example):

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eventopia
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
NODE_ENV=development

# Email Configuration (for Nodemailer alerts)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret used to sign JWTs
- `JWT_EXPIRE`: Token expiration (e.g. `30d`)
- `CLIENT_URL` or `CORS_ORIGIN`: Frontend origin(s) for CORS (comma-separated)
- `PORT`: Backend port (defaults to `5000`)
- `EMAIL_*`: Credentials for Nodemailer (use an App Password for Gmail)

## Running Locally (Windows PowerShell)

1) Start the backend

```powershell
cd backend
npm install
# create .env with values shown above
npm run dev
```

The backend will listen on the port defined in `.env` (default `5000`).

2) Start the frontend

```powershell
cd frontend
npm install
npm run dev
```

The frontend development server uses Vite (default `http://localhost:5173`). Ensure `CLIENT_URL` or `CORS_ORIGIN` includes that origin for development.

For local backend development, `backend/.env.local` overrides `backend/.env` and uses MongoDB at `mongodb://localhost:27017/eventopia`. Redis and Kafka are disabled by default locally; set `REDIS_ENABLED=true` and `KAFKA_ENABLED=true` when those services are running.

## Running with Docker Compose

The entire application runs behind an **Nginx reverse proxy** as a single entry point.

```
Browser (http://localhost)
        │
     Nginx Gateway (:80)
        │
 ┌──────┴──────┐
 │             │
Frontend    Backend (:5000)
               │
           MongoDB (:27017)
```

### Prerequisites

- **Docker Desktop** installed and running on your system.
- **Docker Compose v2** (included with Docker Desktop).

### Environment Setup

1. Copy the root `.env.example` to a new root file named `.env`:
   ```bash
   cp .env.example .env
   ```
2. Adjust environment parameters if required (defaults work out-of-the-box).

### Running the Application

Start all services with a single command:

```bash
docker compose up --build -d
```

- `--build`: Re-builds images (first run or when code changes).
- `-d`: Runs containers in detached background mode.

### Accessing the Application

Once running, access everything through the Nginx gateway:

| URL | What it serves |
|---|---|
| `http://localhost` | React frontend (via Nginx → Frontend container) |
| `http://localhost/api` | Express backend (via Nginx → Backend container) |
| `localhost:27017` | MongoDB (direct — for dev tools like Compass) |

> **Note:** Frontend and backend ports are NOT directly exposed to the host. All traffic flows through Nginx on port 80.

### Nginx Features

- **Reverse Proxy**: Routes `/api/*` to Express, everything else to React
- **Gzip Compression**: Enabled for HTML, CSS, JS, JSON, SVG, fonts
- **Security Headers**: `X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`, `Referrer-Policy`
- **React Router Support**: Client-side routing works correctly on page refresh
- **Upload Limit**: `client_max_body_size 10m` for future file uploads
- **WebSocket Ready**: Commented Socket.IO proxy block ready for activation

### Checking Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f nginx
docker compose logs -f backend
```

### Stopping Services

```bash
# Stop and preserve database volumes
docker compose down

# Stop and completely reset local volumes
docker compose down -v
```

## Production Deployment (Vercel + Render)

The frontend is deployed to Vercel and the Express API to Render. The `frontend/vercel.json` file configures client-side route fallbacks, and the root `render.yaml` defines the Render web service. Both platforms can deploy automatically from the connected GitHub repository.

### 1. Prepare MongoDB Atlas

Create or select an Atlas cluster, create a database user with access to the `eventopia` database, and copy the application connection string. Configure Atlas network access to permit connections from Render; Render's outbound IPs may not be fixed on the free plan, so restrict access as much as your Atlas plan and deployment allow. Do not commit the connection string.

### 2. Create the Vercel project

1. Import the same GitHub repository into Vercel and set **Root Directory** to `frontend`.
2. Use the Vite defaults: build command `npm run build`, output directory `dist`, and install command `npm install` (or `npm ci`).
3. Deploy once to reserve the production domain. The API will not work until the backend is configured.

### 3. Deploy the API to Render

1. In Render, create a Blueprint from this repository and select `render.yaml`.
2. Supply `MONGODB_URI` when prompted. `CLIENT_URL` is preconfigured as `https://eventopia-1.vercel.app`; change it if you use a different production domain.
3. Render generates `JWT_SECRET`; keep it private. Copy the new Render service URL.
4. Verify `https://<render-service>.onrender.com/health` returns status `OK`.

`render.yaml` starts with Redis and Kafka disabled. Redis is an optional cache and the API falls back to MongoDB. Kafka handles asynchronous email and notification consumers; to retain those features, provision a Kafka-compatible hosted broker and set `KAFKA_ENABLED=true`, `KAFKA_BROKERS`, and the provider's connection settings in Render. For TLS/SASL brokers use `KAFKA_SSL=true` and configure all of `KAFKA_SASL_MECHANISM`, `KAFKA_SASL_USERNAME`, and `KAFKA_SASL_PASSWORD`. Keep credentials in Render's environment settings, never in Git. Configure `EMAIL_USER` and `EMAIL_PASSWORD` there as well if email alerts are required.

The backend safely adds six clearly labeled demo events at startup without deleting or changing existing records. It adds approved listings for public event pages and pending listings for the admin dashboard, skips titles it already inserted, and requires an existing user to own them. Set `SEED_DEMO_EVENTS=false` in Render to disable this behavior. The same safe, repeatable operation is available from the backend directory with `npm run seed:demo`.

### 4. Connect and redeploy the frontend

Add `VITE_API_URL=https://<render-service>.onrender.com/api` to the Vercel Production environment and redeploy. The Vercel production domain must also be included in Render's `CLIENT_URL`.

Vite embeds `VITE_API_URL` at build time, so redeploy Vercel whenever that value changes. Production API URLs must use HTTPS; if the Vercel variable is missing or still points to an insecure HTTP URL, the frontend uses `https://eventopia-1-5.onrender.com/api`. For local development, it defaults to `http://localhost:5000/api`.

### Migration notes

- User and event data must be migrated or retained in MongoDB Atlas; Render does not automatically copy data from an old MongoDB instance.
- The previous EC2 workflow and helper scripts are archived and no longer run.
- Free Render web services may sleep when idle, causing cold starts. Use a paid instance if continuous availability is required.
- Do not upload or commit `eventopia-key.pem`, `.env` files, or deployment archives. Remove old AWS keys from local storage when no longer needed and rotate them if they were ever exposed.

### Local Docker troubleshooting

| Issue | Fix |
|---|---|
| `502 Bad Gateway` | Check the backend with `docker compose logs backend`. |
| Frontend shows blank page | Rebuild with `docker compose build frontend`. |
| API returns CORS errors | Verify `CLIENT_URL` includes the browser origin. |
| Port 80 already in use | Stop the conflicting local server or change the Nginx port mapping. |

---

## Capacity and Registration

Event creation accepts an optional positive integer `capacity`. Events without a capacity remain unlimited for backward compatibility. The API exposes `registrationCount` and the UI displays registered seats, remaining seats, or `Event Full`.

Event pages display capacity in this format:

```text
Capacity: 100 seats
Registered: 1 / 100
Availability: 99 seats remaining
```

Registration uses MongoDB as the authority. On replica-set or sharded MongoDB deployments, the event counter, `Registration` document, legacy `registeredUsers` array, and user reference are committed in one transaction. On standalone MongoDB, the service uses an atomic conditional counter update followed by a unique registration insert and compensates the counter if a follow-up write fails.

Existing events are supported: on backend startup, events missing `registrationCount` are synchronized from `registeredUsers`. Existing events with no `capacity` remain unlimited. The new unique `Registration` index is created automatically by MongoDB/Mongoose; deploy with database permissions that allow index creation or create `{ event: 1, user: 1 }` as a unique index manually.

Successful registrations return `201`. Capacity and duplicate conflicts return `409` with stable codes `EVENT_FULL`, `ALREADY_REGISTERED`, or `CAPACITY_BELOW_REGISTRATIONS`; invalid capacities return `400` with `INVALID_CAPACITY`. Redis invalidates event detail, event lists/search, registration-count, and relevant user-stat keys after successful registration. Redis is never authoritative for seat availability.

Registration Kafka messages are published only after the database operation commits. Kafka failures are logged using the existing fire-and-forget strategy and do not reclaim a successfully committed seat.

## API Endpoints (overview)

Base: `/api`

- Auth
	- `POST /api/auth/register` - Register a new user
	- `POST /api/auth/login` - Login and receive JWT
	- `GET /api/auth/me` - Get current user (requires auth)
	- `PUT /api/auth/updateprofile` - Update profile (requires auth)
	- `PUT /api/auth/updatepassword` - Update password (requires auth)

- Events
	- `GET /api/events` - Get all events (supports query filters)
	- `GET /api/events/:id` - Get event by ID
	- `GET /api/events/college/:collegeName` - Events by college
	- `GET /api/events/institution/:institutionType` - Events by institution (IIT/NIT/IIIT)
	- `POST /api/events` - Create event (requires auth)
	- `PUT /api/events/:id` - Update event (requires auth, owner or admin)
	- `DELETE /api/events/:id` - Delete event (requires auth, owner or admin)
	- `POST /api/events/:id/register` - Register for event (requires auth)
	- `POST /api/events/:id/unregister` - Unregister from event (requires auth)
	- `PUT /api/events/:id/approve` - Approve event (admin only)
	- `PUT /api/events/:id/reject` - Reject event (admin only)

- Users
	- `GET /api/users/events` - Get events submitted by the user (requires auth)
	- `GET /api/users/registered-events` - Get user's registered events (requires auth)
	- `GET /api/users/stats` - Get user statistics (requires auth)

- Subscriptions & Notifications
	- `GET /api/subscriptions` - Get user's following preferences
	- `POST /api/subscriptions/update` - Update following preferences
	- `GET /api/notifications` - Get user's in-app notifications
	- `PUT /api/notifications/:id/read` - Mark a notification as read
	- `PUT /api/notifications/read-all` - Mark all as read

## Redis Caching & API Rate Limiting

Eventopia utilizes **Redis** as a high-performance in-memory cache and API rate limiting store to minimize database load and ensure application security.

### Caching Architecture

- **Primary Database**: MongoDB (Atlas/Local) handles persistent storage.
- **Cache Layer**: Redis caches expensive, high-frequency read operations.
- **Fault Tolerance**: If Redis becomes offline or fails, the application automatically falls back to direct MongoDB queries, keeping all endpoints functional.

### Event Page Cache and Seat Authority

The event detail snapshot is cached under `events:id:<eventId>` and may contain the title, description, date, venue, organizer, capacity, and a registration-count snapshot. This improves event-page response time, but it is never used to approve registrations. MongoDB remains authoritative for `capacity` and `registrationCount`.

For high-traffic events, a stale Redis snapshot can briefly display an old count. A registration request always performs MongoDB's atomic conditional seat claim. If another user has taken the final seat, the API returns `409 EVENT_FULL`; the frontend refreshes event details and displays the current availability. Successful registrations and cancellations invalidate event-detail, list/search, registration-count, and dashboard-statistic keys.

### Caching Strategy & Expirations

Different TTL (Time-To-Live) values are applied to endpoints to balance performance and freshness:

| Cache Key Pattern | Cached Endpoint | TTL (Seconds) | Expiration Class |
|---|---|---|---|
| `events:list:<queries>` | `GET /api/events` (Homepage lists) | 300 (5m) | Short |
| `events:search:<query>` | `GET /api/events?search=...` | 900 (15m) | Medium |
| `events:id:<id>` | `GET /api/events/:id` (Details) | 900 (15m) | Medium |
| `college:events:<slug>` | `GET /api/events/college/:name` | 900 (15m) | Medium |
| `institution:<type>` | `GET /api/events/institution/:type` | 900 (15m) | Medium |
| `user:stats:<userId>` | `GET /api/users/stats` (Dashboard) | 600 (10m) | Medium |
| `notifications:unread:<userId>` | `GET /api/notifications/unread-count` | 60 (1m) | Short |

### Selective Cache Invalidation

To guarantee cache consistency, we avoid bulk flushes and selectively invalidate keys when data updates:

- **Create Event**: Invalidates cached query lists, searches, college, institution, and creator stats.
- **Update / Approve / Delete Event**: Deletes specific event details cache (`events:id:<id>`), and invalidates all query lists, searches, college, institution, and creator stats.
- **Register / Unregister**: Invalidates event details cache, query lists, registration-count keys, and statistics for both the registrant and the creator.
- **Notification read/delete/inserted**: Deletes the specific user's count cache (`notifications:unread:<userId>`).
- **Profile Update**: Invalidates user stats cache and general event lists.

### API Rate Limiting

To prevent abuse, Redis rate-limits high-risk endpoints per IP address. If rate limits are exceeded, a `429 Too Many Requests` status is returned.

| Target Route | Method | Max Requests | Window (Seconds) |
|---|---|---|---|
| `/api/auth/login` | `POST` | 10 | 60 |
| `/api/auth/register` | `POST` | 10 | 60 |
| `/api/events` | `POST` | 5 | 60 |

### Performance Benchmark Results

Average response time measurements show significant improvement when caching is active:

| Endpoint | Pre-Redis Latency (MongoDB) | Post-Redis Latency (Redis HIT) | Performance Improvement |
|---|---|---|---|
| **Homepage** (`/api/events`) | 132.5 ms | 4.8 ms | **~96% faster** |
| **Search** (`?search=Hackathon`) | 114.5 ms | 5.2 ms | **~95% faster** |
| **Event Details** (`/:id`) | 165.3 ms | 3.5 ms | **~98% faster** |
| **User Stats** (`/stats`) | 95.0 ms | 2.1 ms | **~97% faster** |

*Note: Database queries are reduced to zero on Redis cache hits.*

---

## Apache Kafka — Asynchronous Message Processing

Eventopia uses **Apache Kafka** to decouple long-running background tasks (emails, notifications, analytics) from synchronous API responses. Controllers publish lightweight messages to Kafka topics after completing MongoDB writes, and dedicated consumer workers process them asynchronously.

### Architecture

```
Student/Admin  →  Express API  →  MongoDB (write)
                       │
                       ↓
                  Kafka Producer (fire-and-forget)
                       │
            ┌──────────┼──────────┐
            ↓          ↓          ↓
     Email Consumer  Notif Consumer  Analytics Consumer
     (group: email)  (group: notif)  (group: analytics)
```

### Kafka Topics

| Topic | Published When | Consumers |
|---|---|---|
| `event.created` | New event submitted | — |
| `event.updated` | Event details edited | — |
| `event.approved` | Admin approves event | Email, Notification, Analytics |
| `event.rejected` | Admin rejects event | Email |
| `registration.created` | Student registers for event | Email, Notification, Analytics |
| `registration.cancelled` | Student unregisters | Notification, Analytics |
| `notification.send` | Generic notification (future) | — |
| `email.send` | Generic email (future) | — |

### Consumer Responsibilities

| Consumer | Group ID | Handles |
|---|---|---|
| **Email** | `eventopia-email-consumer` | Subscriber notification emails, rejection emails, registration confirmations |
| **Notification** | `eventopia-notification-consumer` | Bulk in-app notifications, Socket.IO real-time events, Redis cache invalidation |
| **Analytics** | `eventopia-analytics-consumer` | Subscriber count updates, structured registration/cancellation logs |

### Retry & Error Handling

- **Producer**: 5 retries with 1-second initial delay (KafkaJS built-in).
- **Consumer**: 3 retries per message with exponential backoff (100ms → 400ms → 1600ms).
- **Dead Letters**: After exhausting retries, failed messages are logged with structured JSON for debugging.
- **Graceful Fallback**: If Kafka is unavailable, the API continues working normally — background tasks simply don't execute until Kafka recovers.

### Structured Logging & Observability

Eventopia implements structured logging for every Kafka event through `kafkaLogger.js`. All logs are outputted as single-line, machine-parseable JSON objects:

- **Unified Format**: Includes `level`, `component`, `action`, and `timestamp` fields.
- **Publish Telemetry**: Logs topic, message key, event ID, and producer timestamp when messages are published.
- **Consume Telemetry**: Measures processing duration (in milliseconds) and captures producer/consumer timestamp gaps, partition, offset, and final processing status (`SUCCESS`, `RETRY`, `FAILED`, `DLQ`).
- **Standardized Tracing**: Allows developers to trace an event's entire lifecycle from creation to individual group consumptions.

### Kafka Troubleshooting

| Issue | Fix |
|---|---|
| `[Kafka Producer] Initial connection failed` | Kafka may not be ready yet (15-30s startup). The producer will retry automatically. |
| `[Kafka Consumer:*] Failed to start` | Check Kafka container: `docker compose logs kafka` |
| Consumers not receiving messages | Verify topics exist: `docker exec eventopia-kafka kafka-topics --bootstrap-server localhost:9092 --list` |
| Kafka container keeps restarting | Check Zookeeper: `docker compose logs zookeeper` |

---

## Contributing

Contributions are welcome. A suggested workflow:

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes and open a pull request

Please open issues for bugs or feature requests.

## License



## Notes / Next steps

- Upload screenshots to the `images/` directory; reference them in this README where the placeholders are.
- Consider adding a `.env.example` file in `backend/` with the environment variables shown above.
- Add CI, tests, and deployment instructions when ready.

---


