import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

// Custom Metrics
const heartbeatLatency = new Trend('heartbeat_duration_ms', true);
const heartbeatSuccessRate = new Rate('heartbeat_success_rate');
const totalHeartbeats = new Counter('total_heartbeats');

// Helper to generate a realistic deterministic UUID from a seed
function generateUuid(vu, iter) {
  const hex = '0123456789abcdef';
  let uuid = '';
  for (let i = 0; i < 36; i++) {
    if (i === 8 || i === 13 || i === 18 || i === 23) {
      uuid += '-';
    } else if (i === 14) {
      uuid += '4';
    } else if (i === 19) {
      uuid += hex[(Math.floor(Math.random() * 4) + 8)];
    } else {
      uuid += hex[Math.floor(Math.random() * 16)];
    }
  }
  return uuid;
}

// Fixed pool of test video IDs to simulate 100 popular concurrent streams
const VIDEO_IDS = [
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444',
  '55555555-5555-5555-5555-555555555555',
  '66666666-6666-6666-6666-666666666666',
  '77777777-7777-7777-7777-777777777777',
  '88888888-8888-8888-8888-888888888888',
  '99999999-9999-9999-9999-999999999999',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
];

export const options = {
  stages: [
    { duration: '30s', target: 250 },   // Stage 1: Ramp-up to 250 VUs
    { duration: '1m', target: 1000 },    // Stage 2: Ramp-up to 1,000 VUs
    { duration: '3m', target: 1000 },    // Stage 3: Hold 1,000 concurrent VUs
    { duration: '30s', target: 0 },      // Stage 4: Ramp-down to 0 VUs
  ],
  thresholds: {
    http_req_failed: ['rate<0.001'],                     // Error rate < 0.1% (99.9% SLA)
    http_req_duration: ['p(95)<50', 'p(99)<100'],        // p95 < 50ms, p99 < 100ms
    heartbeat_success_rate: ['rate>0.999'],              // Custom success metric > 99.9%
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

export default function () {
  // Each Virtual User (VU) simulates an active viewer
  const userId = generateUuid(__VU, __ITER);
  const videoId = VIDEO_IDS[(__VU - 1) % VIDEO_IDS.length];
  const positionSeconds = Math.min((__ITER + 1) * 5, 600); // 5s increment per heartbeat
  const durationSeconds = 600;

  const url = `${BASE_URL}/api/v1/engagement/progress`;
  const payload = JSON.stringify({
    videoId: videoId,
    positionSeconds: positionSeconds,
    durationSeconds: durationSeconds,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
      'X-User-Roles': 'ROLE_VIEWER,VIEWER',
    },
    tags: { name: 'PlaybackHeartbeat' },
    timeout: '3s',
  };

  const res = http.post(url, payload, params);

  totalHeartbeats.add(1);
  heartbeatLatency.add(res.timings.duration);

  const isSuccess = check(res, {
    'status is 200': (r) => r.status === 200,
    'latency <= 100ms': (r) => r.timings.duration <= 100,
    'response has success flag': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.success === true;
      } catch (e) {
        return false;
      }
    },
  });

  heartbeatSuccessRate.add(isSuccess);

  // Simulate realistic 5-second interval between playback heartbeats
  sleep(5);
}
