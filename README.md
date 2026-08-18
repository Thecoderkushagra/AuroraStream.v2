<div align="center">

# ⚡ AuroraStream v2

### *Distributed, Enterprise-Grade Event-Driven Video Streaming & Recommendation Engine*

[![Java 21](https://img.shields.io/badge/Java-21-orange.svg?logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot 3.3.4](https://img.shields.io/badge/Spring%20Boot-3.3.4-brightgreen.svg?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Spring Cloud 2023.0.3](https://img.shields.io/badge/Spring%20Cloud-2023.0.3-blue.svg?logo=spring&logoColor=white)](https://spring.io/projects/spring-cloud)
[![React 18](https://img.shields.io/badge/React-18-61DAFB.svg?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%205.x-blue.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-KRaft%203.7-black.svg?logo=apachekafka&logoColor=white)](https://kafka.apache.org/)
[![Elasticsearch](https://img.shields.io/badge/Elasticsearch-8.13.4-005571.svg?logo=elasticsearch&logoColor=white)](https://www.elastic.co/)
[![Redis](https://img.shields.io/badge/Redis-7.2-DC382D.svg?logo=redis&logoColor=white)](https://redis.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791.svg?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![MinIO S3](https://img.shields.io/badge/MinIO-S3%20Compatible-C72C48.svg?logo=minio&logoColor=white)](https://min.io/)
[![Grafana LGTM](https://img.shields.io/badge/Observability-LGTM%20Stack-F46800.svg?logo=grafana&logoColor=white)](https://grafana.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

<br/>

<p align="center">
  <strong>AuroraStream v2</strong> is a cloud-native, high-throughput video streaming platform engineered with a strict <strong>Database-per-Service Microservices Architecture</strong>. It incorporates direct-to-S3 multi-gigabyte video ingestion, distributed ABR (Adaptive Bitrate) FFmpeg transcoding, high-throughput Redis write-behind playback tracking, real-time tag affinity learning, candidate retrieval recommendation algorithms, faceted Elasticsearch full-text search, and end-to-end distributed telemetry via the LGTM stack.
</p>

---

<img src="flow.svg" alt="AuroraStream v2 Architecture & Data Flow" width="100%" />

---

</div>

## 📑 Table of Contents

- [🏛️ Architectural Invariants & Key Capabilities](#-architectural-invariants--key-capabilities)
- [🧩 Microservice Landscape & Port Registry](#-microservice-landscape--port-registry)
- [🏗️ System Architecture & Data Pipelines](#-system-architecture--data-pipelines)
  - [1. Direct-to-Storage Ingestion & Outbox Publication](#1-direct-to-storage-ingestion--outbox-publication)
  - [2. Isolated ABR Transcoding Engine](#2-isolated-abr-transcoding-engine)
  - [3. High-Throughput Playback & Resume Pipeline](#3-high-throughput-playback--resume-pipeline)
  - [4. Real-Time 2-Stage Recommendation Engine](#4-real-time-2-stage-recommendation-engine)
  - [5. Resilient Inter-Service OpenFeign Mesh](#5-resilient-inter-service-openfeign-mesh)
- [🔭 Observability & Distributed Telemetry (LGTM Stack)](#-observability--distributed-telemetry-lgtm-stack)
- [🎨 Frontend & Custom Video Player](#-frontend--custom-video-player)
- [📂 Repository Structure](#-repository-structure)
- [⚙️ Prerequisites & Backing Infrastructure](#️-prerequisites--backing-infrastructure)
- [🚀 Quick Start & Launch Guide](#-quick-start--launch-guide)
  - [Step 1: Start Backing Infrastructure](#step-1-start-backing-infrastructure)
  - [Step 2: Verify Backing Services](#step-2-verify-backing-services)
  - [Step 3: Start Observability Stack](#step-3-start-observability-stack)
  - [Step 4: Build Backend Microservices](#step-4-build-backend-microservices)
  - [Step 5: Launch Microservices](#step-5-launch-microservices)
  - [Step 6: Launch React Frontend](#step-6-launch-react-frontend)
  - [Default Super-Admin Credentials](#default-super-admin-credentials)
- [📡 REST API Reference & Postman Collection](#-rest-api-reference--postman-collection)
- [🧪 Load Testing & Chaos Engineering](#-load-testing--chaos-engineering)
- [🛡️ Security, Identity & RBAC Hierarchy](#️-security-identity--rbac-hierarchy)
- [📜 License & Author](#-license--author)

---

## 🏛️ Architectural Invariants & Key Capabilities

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 CORE ARCHITECTURAL INVARIANTS                                   │
├─────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Zero Cross-Database Foreign Keys : Logical UUID isolation across all microservice datastores.│
│ 2. Zero Media Tunneling             : Multi-GB binary uploads stream direct to S3 via presigned │
│                                       PUTs; media payloads never transit JVM memory buffers.   │
│ 3. Dual-Write Safety (Outbox)       : Database mutations write to local outbox_events before    │
│                                       asynchronous dispatch to Apache Kafka.                   │
│ 4. Zero-Trust Gateway Perimeter     : Edge JWT verification; downstream services trust injected │
│                                       X-User-* headers with external Authorization stripped.    │
│ 5. Isolated CPU Transcoder Compute  : FFmpeg HLS encoding runs in bounded platform thread pools │
│                                       with scratch disk lifecycle cleanup in finally blocks.   │
│ 6. Sub-Millisecond Playback Ingestion: Redis atomic fast-writes + Kafka async write-behind       │
│                                       prevent synchronous database lock contention under load. │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Database-per-Service Isolation:** 3 dedicated PostgreSQL schemas (`aurora_auth_db`, `aurora_catalog_db`, `aurora_engagement_db`), independent Redis cache instances, Kafka message broker, and Elasticsearch index.
- **Adaptive Bitrate (ABR) Streaming:** Automated multi-variant HLS generation with 1080p, 720p, and 360p streams bundled into a unified `master.m3u8` manifest with AES-128 segment encryption capability.
- **2-Stage Mathematical Recommendation Engine:** Dynamic tag affinity learning from playback heartbeats combined with Elasticsearch candidate retrieval and sub-10ms in-memory ranking with exponential recency decay.
- **Sub-50ms Faceted Search & Autocomplete:** Elasticsearch Edge N-gram (2–20 chars) analyzer powering real-time prefix suggestions and multi-match weighted fuzzy search (`title^3`, `description`, `channelName`).
- **Resilience & Circuit Breaking:** Resilience4j circuit breakers, exponential backoff retries, and fallback factories across all OpenFeign inter-service boundaries.
- **Distributed Observability:** Complete LGTM stack (Prometheus, Grafana, Tempo, Loki, Promtail) with W3C `traceparent` context propagation, 10-panel health dashboard, and PostHog video retention analytics.

---

## 🧩 Microservice Landscape & Port Registry

| Microservice | Port | Primary Datastore | Core Responsibilities & Domain Context | Health Endpoint |
| :--- | :---: | :--- | :--- | :--- |
| **`eureka-discovery-server`** | `8761` | In-Memory Registry | Netflix Eureka service registry, heartbeat monitoring, instance discovery. | `/actuator/health` |
| **`gateway-service`** | `8080` | Redis 7.2 | Edge perimeter, reactive WebFlux JWT verification, Token Bucket rate limiting, context header mutation (`X-User-*`), CORS. | `/actuator/health` |
| **`auth-user-service`** | `8081` | PostgreSQL (`aurora_auth_db`) | User authentication (BCrypt, JJWT), refresh token rotation, creator channels, subscriptions, RBAC, master admin bootstrapper. | `/actuator/health` |
| **`video-catalog-service`** | `8082` | PostgreSQL (`aurora_catalog_db`) | Video metadata CRUD, presigned S3 PUT generation, Transactional Outbox pattern publisher, OpenFeign batch channel resolver. | `/actuator/health` |
| **`transcoder-worker`** | `8084` | MinIO / Local FS Buffer | Kafka consumer (`video.events`), FFmpeg/FFprobe ABR transcoding (1080p, 720p, 360p), HLS manifest generation, MinIO upload. | `/actuator/health` |
| **`engagement-service`** | `8083` | Redis + PostgreSQL (`aurora_engagement_db`) | High-throughput resume points (30-day TTL), Kafka heartbeat write-behind consumer, MyList bookmarks, watch history archive. | `/actuator/health` |
| **`search-service`** | `8085` | Elasticsearch (`videos_v2`) | Full-text fuzzy search, category term aggregations, Edge N-gram 2-20 autocomplete suggestions, Kafka event sync. | `/actuator/health` |
| **`recommendation-service`** | `8086` | Redis + Elasticsearch | Real-time tag affinity learning from heartbeats, 2-stage candidate retrieval and exponential decay scoring, cold-start trending feed. | `/actuator/health` |
| **`frontend`** | `5173` | Browser Cache / LocalStorage | React 18, TypeScript strict mode, Tailwind CSS (`Design.md`), custom HLS player, direct upload wizard, Admin panel. | `http://localhost:5173` |

---

## 🏗️ System Architecture & Data Pipelines

### 1. Direct-to-Storage Ingestion & Outbox Publication

Multi-gigabyte video uploads completely bypass the API Gateway and JVM microservices to prevent heap saturation, thread starvation, and GC pauses:

```
[ Creator Client ] ──────── 1. POST /api/v1/studio/videos/presigned-upload ──────► [ Video Catalog Service ]
        │                                                                                     │
        │ ◄──────────────── 2. Returns S3 Presigned PUT URL + videoId ────────────────────────┘
        │
        ├──────── 3. Direct Binary Chunked PUT (Zero JVM Tunneling) ──────────► [ MinIO / S3 Storage ]
        │                                                                       (Bucket: aurora-raw-uploads)
        │
        ▼ 4. POST /api/v1/studio/videos/{id}/metadata (Title, Tags, Category)
[ Video Catalog Service ] ──► Atomic DB Transaction:
                                 ├── 1. Insert Video (status = 'PROCESSING')
                                 └── 2. Insert OutboxEvent ('VIDEO_UPLOADED')
                                            │
                                            ▼ (Scheduled Outbox Poller / Publisher)
                                 [ Kafka Topic: video.events ]
```

### 2. Isolated ABR Transcoding Engine

The transcoding worker operates strictly as an asynchronous, event-driven compute engine on a bounded platform thread pool:

```
[ Kafka: video.events ] ──► Consumes 'VIDEO_UPLOADED' (Partition Key: videoId)
        │
        ▼
[ Transcoder Worker Service ]
        │
        ├── 1. Download raw MP4 from MinIO to isolated scratch disk: `/tmp/aurora-transcoder/{videoId}/`
        ├── 2. Execute FFprobe: extract duration, resolution, codecs, and bitrate
        ├── 3. Execute FFmpeg ABR Matrix in parallel:
        │       • 1080p @ 4500 kbps (1920x1080) -> `1080p.m3u8`
        │       • 720p  @ 2200 kbps (1280x720)  -> `720p.m3u8`
        │       • 360p  @ 800 kbps  (640x360)   -> `360p.m3u8`
        │       • Generate unified multi-variant playlist: `master.m3u8`
        ├── 4. Upload HLS segments & playlists to MinIO (Bucket: `aurora-hls-streams/videos/{videoId}/`)
        ├── 5. Scratch Disk Lifecycle: Guaranteed cleanup in `finally` block
        └── 6. Publish 'VIDEO_READY' event to Kafka topic `video.events`
                    │
                    ├──► [ Video Catalog Service ]   ──► Sets DB Status = 'READY', updates duration & HLS URL
                    ├──► [ Search Service ]          ──► Indexes document in Elasticsearch `videos_v2`
                    └──► [ Recommendation Service ]  ──► Updates candidate video pool
```

### 3. High-Throughput Playback & Resume Pipeline

During active video playback, frontend players emit heartbeats every 5 seconds. To absorb massive write volume without database degradation, AuroraStream uses a dual-tier write-behind architecture:

```
[ Frontend Video Player ] ──► POST /api/v1/engagement/progress (every 5 seconds)
                                     │
                                     ▼
                          [ Engagement Service ]
                                     │
                 ┌───────────────────┴───────────────────┐
                 │ (Atomic Fast-Write: < 1ms)            │ (Async Event)
                 ▼                                       ▼
         [ Redis String ]                      [ Kafka Topic: playback.heartbeats ]
   `user:{userId}:resume:{videoId}`                      │
   TTL: 30 Days (2,592,000s)                             ▼
                                               [ Kafka Write-Behind Consumer ]
                                                         │
                                                         ▼ (Batch UPSERT)
                                               [ PostgreSQL: watch_history_archive ]
                                               (Sets `completed = true` if progress >= 90%)
```

### 4. Real-Time 2-Stage Recommendation Engine

AuroraStream dynamically learns viewer preferences in real-time without requiring expensive offline batch jobs:

```
[ Kafka: playback.heartbeats ] ──► Consumes heartbeat ──► OpenFeign batch resolve video tags
                                                                 │
                                                                 ▼
                                                    [ Redis Sorted Set: ZINCRBY ]
                                                    `user:{userId}:affinities` (TTL 30 Days)
```

When a user requests their home feed (`GET /api/v1/feed/home`), recommendations execute in two sub-10ms stages:

$$\text{FinalScore} = \left(S_{\text{affinity}} \times 0.45\right) + \left(\ln(1 + \text{views}) \times 0.25\right) + \left(e^{-\lambda \cdot \Delta t} \times 0.30\right)$$

- **Stage 1 (Candidate Retrieval):** Queries Elasticsearch for top 60 candidates matching the user's top affinity tags while excluding videos in Redis Set `user:{userId}:seen_videos` (7-day TTL). If the user is anonymous or has no history, cold-start trending candidates (most viewed/liked within $\le 7$ days) are retrieved.
- **Stage 2 (In-Memory Scoring):** Evaluates candidate scores combining dot-product tag affinity ($0.45$), log-scaled popularity ($0.25$), and exponential recency decay ($\lambda = 0.015$, $0.30$).

### 5. Resilient Inter-Service OpenFeign Mesh

To prevent $N+1$ network roundtrips and cascading failures across microservices, inter-service communication utilizes batched endpoints and Resilience4j circuit breakers:

```
[ Video Catalog / Engagement / Search ]
                 │
                 ├── 1. OpenFeign Request Interceptor: Propagates W3C `traceparent` & `X-User-*` headers
                 ├── 2. Batched Payload: `POST /internal/v1/channels/batch` -> Map<UUID, ChannelSummaryResponse>
                 │
                 ▼
     [ Resilience4j Circuit Breaker ]
     ├── Closed (Normal)     ──► Resolves metadata from target service
     ├── Open (Degraded)     ──► Triggers `FallbackFactory`: Returns fallback DTO with placeholder metadata
     └── Half-Open (Testing) ──► Evaluates canary calls with automatic self-healing recovery
```

---

## 🔭 Observability & Distributed Telemetry (LGTM Stack)

AuroraStream v2 implements enterprise observability across metrics, distributed traces, structured logs, and frontend user retention curves:

```
                                      [ Incoming HTTP Request ]
                                                  │
                                                  ▼ (W3C traceparent injected)
                                         [ API Gateway (8080) ]
                                                  │
                            ┌─────────────────────┼─────────────────────┐
                            ▼                     ▼                     ▼
                     [ OpenFeign RPC ]      [ Kafka Producer ]    [ Actuator Metrics ]
                            │                     │                     │
                            ▼                     ▼                     ▼
                   [ Auth / Catalog /     [ Transcoder /        [ Prometheus Scraping ]
                     Engagement / Search ]  Recommendation ]      (Port: 9090)
                            │                     │                     │
                            └──────────┬──────────┘                     │
                                       │ (OTLP HTTP: 4318)              │
                                       ▼                                │
                         [ Tempo Distributed Tracing ]                  │
                                 (Port: 3200)                           │
                                       │                                │
                       (Linked via traceId / spanId)                    │
                                       ▼                                │
                           [ Loki Structured Logs ]                     │
                            (Scraped by Promtail)                       │
                                       │                                │
                                       └───────────────┬────────────────┘
                                                       │
                                                       ▼
                                     ┌──────────────────────────────────┐
                                     │   Unified Grafana Dashboards     │
                                     │          (Port: 3000)            │
                                     │  • Gateway RPS & Latency (p95/99)│
                                     │  • Microservice Circuit Breakers │
                                     │  • Kafka Consumer Lag & Offsets  │
                                     │  • FFmpeg Transcode Duration     │
                                     │  • JVM Heap & CPU Utilization    │
                                     └──────────────────────────────────┘
```

- **Metrics (Prometheus):** Every microservice exports Micrometer metrics on `/actuator/prometheus` at 10-second scrape intervals with percentiles histograms (`http.server.requests`, `jvm.memory.used`, `kafka.consumer.fetch.manager.records.lag`).
- **Distributed Tracing (Tempo & OpenTelemetry):** W3C `traceparent` context flows end-to-end through edge gateway, OpenFeign RPC headers, and Kafka `ConsumerRecord` headers with non-blocking OTLP HTTP export (`http://localhost:4318/v1/traces`).
- **Log Correlation (Loki & Promtail):** Microservices output structured logs formatted with `[%p [service-name,traceId,spanId]]`. Grafana provides one-click navigation between log lines and distributed trace waterfalls.
- **Frontend Video Analytics (PostHog):** The web player instruments key playback milestones: video start, 25%, 50%, 75%, and 100% completion retention curves, resolution quality switches, and search queries.

---

## 🎨 Frontend & Custom Video Player

The frontend is built with React 18, TypeScript strict mode, and Tailwind CSS derived from the **`Design.md`** design system:

```
Base Background  : #09090b (Dark Neutral)
Card Surface     : #121215 (Border: #27272a)
Dark Inset Input : #0d0d10 (Focus: #3b82f6)
Signature Pill   : Solid White (#ffffff) text-black on active navigation
Typography       : Urbanist (Google Fonts, weights 400-900)
```

### 📺 Custom HLS Video Player Engine (`HlsVideoPlayer.tsx`)
- **Lifecycle Safety:** Automatic cleanup of HLS instances, event listeners, and timers upon unmount (`hls.destroy()`) to prevent memory leaks.
- **Adaptive Bitrate Switching:** Dynamic quality selector supporting `Auto`, `1080p`, `720p`, and `360p`.
- **Buffered Progress Visualizer:** Dual-layer seekbar rendering real-time buffered chunk ranges alongside current playback position.
- **Automated Resume Continuity:** On mount, queries `/api/v1/engagement/resume/{videoId}` and seeks directly to the user's saved position.
- **Keyboard Shortcuts:** Space (Play/Pause), F (Fullscreen), M (Mute/Unmute), Left/Right Arrows ($\pm 5\text{s}$ seek), Up/Down Arrows (Volume).
- **5-Second Heartbeat Engine:** Emits background progress updates to `engagement-service` without impacting playback frame rates.

---

## 📂 Repository Structure

```
AuroraStream.v2/
├── .agents/                      # Autonomous agent rulebooks, architecture & memory
│   └── rules/
│       ├── Design.md             # Visual design tokens, typography, and palette
│       ├── Memory.md             # Persistent engineering history & context log
│       ├── PDR.md                # Product definition & functional requirements
│       ├── Roadmap.md            # Phased milestone execution registry
│       ├── Rules-Backend.md      # Java 21 & Spring Boot standards
│       ├── Rules-Frontend.md     # React 18 & TypeScript standards
│       └── System-Design.md      # HLD, LLD, schemas, and API contracts
├── common-dto/                   # Universal shared library (ApiResponse, ErrorDetails, Exceptions)
├── eureka-discovery-server/      # Netflix Eureka Service Discovery Registry (8761)
├── gateway-service/              # Spring Cloud Gateway (8080, Reactive WebFlux, Rate Limiter)
├── auth-user-service/            # Auth, User Profiles, Channels, Subscriptions, RBAC (8081)
├── video-catalog-service/        # Video Metadata, Presigned S3 Ingestion, Outbox (8082)
├── engagement-service/           # Watch History, Resume Points, MyList, Heartbeats (8083)
├── transcoder-worker/            # Asynchronous FFmpeg ABR Multi-Bitrate Worker (8084)
├── search-service/               # Elasticsearch Full-Text & Autocomplete Engine (8085)
├── recommendation-service/       # 2-Stage Affinity Retrieval & Ranking Engine (8086)
├── frontend/                     # React 18 + TypeScript + Vite + Tailwind CSS UI
│   ├── src/
│   │   ├── components/           # UI primitives (Button, Input, Card, Badge, Billboard, VideoCard)
│   │   ├── features/             # Feature domains (auth, home, watch, search, studio, admin, library)
│   │   ├── hooks/                # Custom hooks (useAuth, useDebounce)
│   │   ├── layouts/              # RootLayout, Sidebar, Header
│   │   ├── routes/               # AppRoutes, ProtectedRoute, GuestRoute, AdminRoute
│   │   ├── services/             # Axios API service layer (auth, catalog, engagement, search, studio, admin)
│   │   └── types/                # Strict TypeScript domain interfaces
├── docker/                       # Containerized infrastructure & observability
│   ├── docker-compose.infra.yml          # Postgres, Redis, Kafka, MinIO, Elasticsearch
│   ├── docker-compose.observability.yml  # Prometheus, Tempo, Loki, Promtail, Grafana
│   ├── grafana/provisioning/             # Pre-configured datasources & 10-panel dashboard
│   ├── init-scripts/                     # PostgreSQL multi-database init script
│   ├── loki/                             # Loki TSDB configuration
│   ├── prometheus/                       # Prometheus scrape configuration
│   ├── promtail/                         # Promtail log pipeline configuration
│   └── tempo/                            # Tempo OTLP tracing configuration
├── load-tests/                   # Performance benchmarks & chaos drills
│   ├── catalog-search-load.js    # 500 VU k6 feed and search benchmark
│   ├── chaos-resilience-test.sh  # Automated circuit breaker chaos verification drill
│   ├── playback-heartbeat-load.js# 1,000 VU k6 playback progress benchmark
│   └── README.md                 # Load testing operational manual
├── scripts/
│   └── verify-infra.sh           # Automated 16-check backing infrastructure smoke test
├── api.json                      # Postman v2.1.0 collection (33 fully configured REST endpoints)
├── flow.svg                      # Master architecture and data flow diagram
├── pom.xml                       # Root Maven multi-module parent descriptor
└── README.md                     # Project documentation
```

---

## ⚙️ Prerequisites & Backing Infrastructure

Ensure the following tools are installed on your host machine:

- **Java Development Kit (JDK):** Version `21` or higher
- **Node.js & npm:** Node `v20.x` or `v22.x`, npm `v10.x` or higher
- **Docker & Docker Compose:** Docker Engine `24.x+`, Compose `v2.x+`
- **FFmpeg & FFprobe:** Installed locally for the transcoder worker (`ffmpeg >= 4.4`)
- **k6:** (Optional) For executing load and performance tests

### Backing Infrastructure Ports & Services

| Service | Host Port | Internal Port | Credentials / Target |
| :--- | :---: | :---: | :--- |
| **PostgreSQL 16** | `5432` | `5432` | User: `aurora_admin` \| Pass: `aurora_secure_password_123`<br>Databases: `aurora_auth_db`, `aurora_catalog_db`, `aurora_engagement_db` |
| **Redis 7.2** | `6379` | `6379` | Standalone cache, rate limiting, and affinity store |
| **Apache Kafka 3.7** | `9092` | `9092` | KRaft Mode (Cluster ID: `4L622nShTUiGHScQYdPnow`) |
| **MinIO S3** | `9000` / `9001` | `9000` / `9001` | User: `minioadmin` \| Pass: `minioadmin`<br>Buckets: `aurora-raw-uploads` (Private), `aurora-hls-streams` (Public) |
| **Elasticsearch 8.13.4** | `9200` | `9200` | Single-node cluster (`discovery.type=single-node`, security disabled) |
| **Prometheus** | `9090` | `9090` | Metrics scraper targeting all `/actuator/prometheus` endpoints |
| **Grafana** | `3000` | `3000` | User: `admin` \| Pass: `admin` (Pre-provisioned dashboards) |
| **Tempo** | `3200` / `4318` | `3200` / `4318` | Distributed tracing storage & OTLP HTTP receiver |
| **Loki** | `3100` | `3100` | Centralized TSDB log storage |

---

## 🚀 Quick Start & Launch Guide

### Step 1: Start Backing Infrastructure

Spin up PostgreSQL, Redis, Kafka, MinIO, and Elasticsearch:

```bash
docker compose -f docker/docker-compose.infra.yml up -d
```

### Step 2: Verify Backing Services

Execute the automated 16-point infrastructure health check script:

```bash
chmod +x scripts/verify-infra.sh
./scripts/verify-infra.sh
```

### Step 3: Start Observability Stack

Launch Prometheus, Tempo, Loki, Promtail, and Grafana:

```bash
docker compose -f docker/docker-compose.observability.yml up -d
```

### Step 4: Build Backend Microservices

Build all 10 Maven modules using the root Maven wrapper:

```bash
./mvnw clean install -DskipTests
```

### Step 5: Launch Microservices

Start the microservices in the following sequence in separate terminal tabs (or via your IDE):

```bash
# 1. Service Registry (Eureka)
java -jar eureka-discovery-server/target/eureka-discovery-server-2.0.0.jar

# 2. API Gateway
java -jar gateway-service/target/gateway-service-2.0.0.jar

# 3. Core Domain Services
java -jar auth-user-service/target/auth-user-service-2.0.0.jar
java -jar video-catalog-service/target/video-catalog-service-2.0.0.jar
java -jar engagement-service/target/engagement-service-2.0.0.jar
java -jar transcoder-worker/target/transcoder-worker-2.0.0.jar
java -jar search-service/target/search-service-2.0.0.jar
java -jar recommendation-service/target/recommendation-service-2.0.0.jar
```

### Step 6: Launch React Frontend

Navigate to the `frontend` directory, install dependencies, and start the Vite development server:

```bash
cd frontend
npm install
npm run dev
```

Access the frontend application at: **`http://localhost:5173`**

### Default Super-Admin Credentials

On a clean database boot, `auth-user-service` automatically seeds a root `MASTER_ADMIN` account:

- **Email:** `admin@aurora.stream`
- **Password:** `AdminPassword123!`
- **Handle:** `@masteradmin`
- **Role:** `MASTER_ADMIN`
- **Admin Control Panel:** `http://localhost:5173/admin`

---

## 📡 REST API Reference & Postman Collection

The repository includes a comprehensive, verified Postman collection located at **[`api.json`](api.json)** containing **33 fully configured endpoints** across 10 modular folders:

```
api.json (Postman v2.1.0 Collection)
├── 01 - Authentication & Session       (Register, Login, Refresh, Me, Logout)
├── 02 - User Profile & Security        (Update Profile, Change Password)
├── 03 - Channel Profiles & Social      (Get Channel, Get by Handle, Toggle Subscribe)
├── 04 - Creator Studio & Upload        (Presigned PUT, Metadata Save, Channel Videos, Delete)
├── 05 - Public Video Catalog           (Video Detail, Channel Videos, Public Feed)
├── 06 - Engagement & Watch History     (Record Heartbeat, Resume Point, Watch History, MyList)
├── 07 - Search & Autocomplete          (Faceted Fuzzy Search, Edge N-gram Suggest)
├── 08 - Recommendation Feed            (Personalized Feed, Related Videos)
├── 09 - Admin Moderation & RBAC        (List Users, Update Role, Update Status, Moderate Videos)
├── 10 - Internal Inter-Service (Feign) (Batch Channels, Batch Videos)
└── 11 - Actuator & Telemetry           (Health, Prometheus Metrics)
```

### Core API Summary

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/v1/auth/register` | Register new user & provision creator channel | No |
| `POST` | `/api/v1/auth/login` | Authenticate credentials & set `HttpOnly` JWT cookie | No |
| `POST` | `/api/v1/auth/refresh` | Single-use refresh token rotation | No |
| `GET` | `/api/v1/auth/me` | Fetch authenticated user session profile | Yes |
| `POST` | `/api/v1/studio/videos/presigned-upload` | Request direct S3 presigned PUT URL | Yes (`CREATOR+`) |
| `POST` | `/api/v1/studio/videos/{id}/metadata` | Finalize video metadata & trigger Outbox | Yes (`CREATOR+`) |
| `GET` | `/api/v1/videos/{id}` | Fetch public video metadata & HLS stream URL | No |
| `POST` | `/api/v1/engagement/progress` | Emit 5s playback heartbeat marker | Yes |
| `GET` | `/api/v1/engagement/resume/{videoId}` | Fetch current playback resume point | Yes |
| `GET` | `/api/v1/engagement/my-list` | Fetch user's saved video watchlist | Yes |
| `GET` | `/api/v1/search?q={query}&category={cat}` | Multi-field fuzzy search with aggregations | No |
| `GET` | `/api/v1/search/suggest?q={prefix}` | Sub-50ms Edge N-gram autocomplete suggestions | No |
| `GET` | `/api/v1/feed/home` | 2-stage candidate retrieval personalized feed | No / Yes |
| `GET` | `/api/v1/feed/related/{videoId}` | Content-based related video recommendations | No |
| `GET` | `/api/v1/admin/users` | List all system users with role/status filters | Yes (`ADMIN+`) |
| `PUT` | `/api/v1/admin/users/{userId}/role` | Update user RBAC role (Hierarchy enforced) | Yes (`ADMIN+`) |
| `DELETE`| `/api/v1/admin/videos/{videoId}` | Emergency content takedown & deletion | Yes (`ADMIN+`) |

---

## 🧪 Load Testing & Chaos Engineering

The **[`load-tests/`](load-tests/)** suite validates system performance, throughput, and zero-downtime resilience under high-concurrency conditions:

### 1. Playback Heartbeat Benchmark (1,000 Concurrent VUs)
Simulates 1,000 concurrent streaming sessions emitting 5-second playback heartbeats to `engagement-service`:

```bash
k6 run load-tests/playback-heartbeat-load.js
```
- **SLA Benchmark:** p95 latency $<50\text{ms}$, p99 $<100\text{ms}$, Error rate $<0.1\%$.

### 2. Catalog & Search Benchmark (500 Concurrent VUs)
Tests recommendation feeds (50%), Elasticsearch searches (30%), and autocomplete suggestions (20%):

```bash
k6 run load-tests/catalog-search-load.js
```
- **SLA Benchmark:** p95 latency $<150\text{ms}$, p99 $<250\text{ms}$, Error rate $<0.05\%$.

### 3. Automated Circuit Breaker Chaos Drill
Verifies zero cascading HTTP 500 errors when `auth-user-service` is forcefully halted while `video-catalog-service` is under traffic:

```bash
chmod +x load-tests/chaos-resilience-test.sh
./load-tests/chaos-resilience-test.sh
```
- **Verification:** Resilience4j circuit breaker transitions to `OPEN`, serving degraded fallback metadata with HTTP 200 responses. Once `auth-user-service` is restored, the circuit breaker transitions to `HALF_OPEN` and self-heals back to `CLOSED`.

---

## 🛡️ Security, Identity & RBAC Hierarchy

### Role-Based Access Control (RBAC) Matrix

```
┌──────────────┬─────────────────────────────────────────────────────────────────────────────┐
│ Role         │ Granted Privileges & Capabilities                                           │
├──────────────┼─────────────────────────────────────────────────────────────────────────────┤
│ VIEWER       │ Stream public videos, save to MyList, record watch history, search catalog. │
│ CREATOR      │ All VIEWER capabilities + Upload videos, edit channel, access Studio.      │
│ ADMIN        │ All CREATOR capabilities + Manage VIEWER/CREATOR roles, content takedowns.  │
│ MASTER_ADMIN │ Full system control + Grant/Revoke ADMIN roles, protected from demotion.   │
└──────────────┴─────────────────────────────────────────────────────────────────────────────┘
```

- **Strict Privilege Escalation Prevention:** `ADMIN` users cannot grant or revoke `ADMIN` or `MASTER_ADMIN` roles. Only `MASTER_ADMIN` can assign `ADMIN` privileges.
- **Sole Admin Protection:** The last remaining active `MASTER_ADMIN` cannot self-demote or self-suspend.
- **Edge Token Termination:** JWT access tokens (15-minute expiration) are signed with HMAC-SHA256 and validated at the API Gateway perimeter. Downstream services receive sanitized identity headers (`X-User-Id`, `X-User-Roles`).
- **Opaque Refresh Rotation:** Refresh tokens (7-day lifespan) rotate upon every use. Using a previously revoked refresh token triggers immediate session invalidation.

---

## 📜 License & Author

This project is open-source software licensed under the **[MIT License](LICENSE)**.

<br/>

<div align="center">

Crafted with ❤️ by **[Kushagra](https://github.com/TheCoderKushagra)**

*AuroraStream v2 — Built for Extreme Scale, High Reliability & Cinematic Performance.*

</div>
