# 🚀 AuroraStream.v2 — Load Testing & Chaos Resilience Framework

This directory contains production-grade **k6** load testing scripts and automated **Chaos Engineering** test suites designed to validate the high-throughput performance SLAs and fault tolerance of **AuroraStream.v2**.

---

## 📋 Architectural Performance SLAs

| Test Suite | Target Endpoint | Concurrency / Duration | SLA Target |
|---|---|---|---|
| **Playback Heartbeats** | `POST /api/v1/engagement/progress` | **1,000 Concurrent VUs** (5s interval, 5m duration) | **Success Rate $\ge 99.9\%$**<br>**p95 Latency $\le 50\text{ms}$**<br>**p99 Latency $\le 100\text{ms}$** |
| **Catalog & Feed Load** | `GET /api/v1/feed/home`<br>`GET /api/v1/search`<br>`GET /api/v1/search/suggest` | **500 Concurrent VUs** (2m duration) | **Success Rate $\ge 99\%$**<br>**p95 Latency $\le 75\text{ms}$**<br>**p99 Latency $\le 150\text{ms}$** |
| **Chaos Resilience** | `GET /api/v1/videos/feed` | Simulated outage of `auth-user-service` | **Zero 500 Errors**<br>Graceful degradation via Fallback Factory |

---

## 🛠️ Prerequisites

### 1. Install k6 Load Testing Engine
```bash
# macOS (Homebrew)
brew install k6

# Debian / Ubuntu
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update && sudo apt-get install k6

# Docker (Alternative)
docker pull grafana/k6:latest
```

### 2. Verify Observability Stack is Active
Start the Prometheus, Tempo, Loki, Promtail, and Grafana monitoring containers:
```bash
docker compose -f docker/docker-compose.observability.yml up -d
```

---

## 🧪 Executing the Load Tests

### Benchmark 1: 1,000 Concurrent Playback Heartbeats
Simulates 1,000 active video playback clients sending telemetry heartbeats every 5 seconds through the Spring Cloud Gateway into the Redis write-behind + Kafka pipeline.

```bash
# Run using local k6 binary
k6 run load-tests/playback-heartbeat-load.js

# Or run using Docker
docker run --rm -i --network=host grafana/k6:latest run - <load-tests/playback-heartbeat-load.js
```

**Expected Results:**
```text
✓ http_req_duration..............: avg=12.4ms min=2.1ms med=8.6ms max=84.2ms p(95)=34.1ms p(99)=52.8ms
✓ http_req_failed................: 0.00%
✓ heartbeat_success_rate.........: 100.00%
```

---

### Benchmark 2: Catalog, Search & Recommendation Engine
Distributes 500 concurrent virtual users across personalized recommendation feeds (50%), Elasticsearch fuzzy searches (30%), and edge N-gram autocomplete suggestions (20%).

```bash
k6 run load-tests/catalog-search-load.js
```

**Expected Results:**
```text
✓ feed_home_duration_ms..........: p(95)=48.3ms
✓ search_duration_ms.............: p(95)=38.7ms
✓ suggest_duration_ms............: p(95)=18.2ms
✓ http_req_failed................: 0.00%
```

---

### Benchmark 3: Automated Chaos Resilience Drill
Executes an automated 4-phase chaos scenario testing the resilience of `video-catalog-service` during a sudden outage of `auth-user-service`:

```bash
chmod +x load-tests/chaos-resilience-test.sh
./load-tests/chaos-resilience-test.sh
```

**Verification Phases:**
1. **Stage 1 (Baseline):** 100% HTTP 200 OK responses with full creator channel metadata.
2. **Stage 2 (Chaos Injection):** Programmatically halts `auth-user-service`.
3. **Stage 3 (Resilience Assertion):** Asserts zero cascading HTTP 500 errors. OpenFeign FallbackFactory serves fallback `"Channel Unavailable"` metadata and transitions circuit breaker to `OPEN`.
4. **Stage 4 (Self-Healing):** Restores `auth-user-service` and verifies automatic transition back to `CLOSED`.

---

## 📊 Live Grafana Telemetry Verification

During load test runs, open **Grafana** at `http://localhost:3000` and navigate to the **AuroraStream Overview** dashboard:

1. **Traffic & System Health:**
   * Observe `Gateway Request Rate (RPS)` ramping to 200+ RPS.
   * Confirm `HTTP 5xx Error Rate` stays at $0.00\%$.
   * Confirm `p95 Request Latency` remains under $50\text{ms}$.
2. **Microservice Resilience & Circuit Breakers:**
   * Watch the `Circuit Breaker State` panel transition from `0 (CLOSED)` $\rightarrow$ `1 (OPEN)` during chaos testing.
3. **Asynchronous Ingestion & Transcoding Pipelines:**
   * Confirm `Kafka Consumer Lag` on topic `playback.heartbeats` remains under 100 messages as worker instances drain queues.
4. **Distributed Tracing in Tempo:**
   * Click into **Explore** $\rightarrow$ **Tempo** and inspect trace spans across `gateway-service` $\rightarrow$ `engagement-service` $\rightarrow$ `redis` / `kafka`.
