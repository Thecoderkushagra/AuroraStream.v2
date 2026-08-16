import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

// Custom Metrics
const feedLatency = new Trend('feed_home_duration_ms', true);
const searchLatency = new Trend('search_duration_ms', true);
const suggestLatency = new Trend('suggest_duration_ms', true);
const requestSuccessRate = new Rate('query_success_rate');
const totalQueries = new Counter('total_queries');

const SEARCH_TERMS = [
  'react',
  'gaming',
  'music',
  'tutorial',
  'aurora',
  'spring',
  'docker',
  'stream',
  'video',
  'code',
  'kubernetes',
  'hls',
  'kafka',
  'redis',
  'elasticsearch',
];

const PREFIX_TERMS = [
  're',
  'gam',
  'mus',
  'tut',
  'aur',
  'spr',
  'doc',
  'str',
  'vid',
  'cod',
  'kub',
  'hl',
  'kaf',
  'red',
  'ela',
];

export const options = {
  stages: [
    { duration: '30s', target: 200 },  // Stage 1: Ramp-up to 200 VUs
    { duration: '1m', target: 500 },   // Stage 2: Ramp-up to 500 VUs
    { duration: '30s', target: 500 },  // Stage 3: Hold 500 VUs
    { duration: '30s', target: 0 },    // Stage 4: Ramp-down
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],                    // Overall error rate < 1%
    http_req_duration: ['p(95)<75', 'p(99)<150'],      // Overall p95 < 75ms, p99 < 150ms
    feed_home_duration_ms: ['p(95)<80'],               // Personalized Feed p95 < 80ms
    search_duration_ms: ['p(95)<75'],                  // Elasticsearch Full-text p95 < 75ms
    suggest_duration_ms: ['p(95)<40'],                 // Edge N-gram Autocomplete p95 < 40ms
    query_success_rate: ['rate>0.99'],                 // 99% query success rate
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';

export default function () {
  const roll = Math.random();
  const vuId = `00000000-0000-0000-0000-${String(__VU).padStart(12, '0')}`;

  const headers = {
    'Accept': 'application/json',
    'X-User-Id': vuId,
    'X-User-Roles': 'ROLE_VIEWER,VIEWER',
  };

  totalQueries.add(1);

  if (roll < 0.50) {
    // 50% Traffic: Personalized Home Feed / Recommendation Service
    const url = `${BASE_URL}/api/v1/feed/home?page=0&size=12`;
    const res = http.get(url, { headers, tags: { name: 'GetHomeFeed' } });

    feedLatency.add(res.timings.duration);
    const ok = check(res, {
      'feed status is 200': (r) => r.status === 200,
      'feed latency <= 100ms': (r) => r.timings.duration <= 100,
    });
    requestSuccessRate.add(ok);

  } else if (roll < 0.80) {
    // 30% Traffic: Elasticsearch Search Service
    const term = SEARCH_TERMS[Math.floor(Math.random() * SEARCH_TERMS.length)];
    const url = `${BASE_URL}/api/v1/search?q=${encodeURIComponent(term)}&page=0&size=20`;
    const res = http.get(url, { headers, tags: { name: 'SearchVideos' } });

    searchLatency.add(res.timings.duration);
    const ok = check(res, {
      'search status is 200': (r) => r.status === 200,
      'search latency <= 100ms': (r) => r.timings.duration <= 100,
    });
    requestSuccessRate.add(ok);

  } else {
    // 20% Traffic: Edge N-Gram Autocomplete Suggestions
    const prefix = PREFIX_TERMS[Math.floor(Math.random() * PREFIX_TERMS.length)];
    const url = `${BASE_URL}/api/v1/search/suggest?q=${encodeURIComponent(prefix)}&limit=5`;
    const res = http.get(url, { headers, tags: { name: 'SearchSuggestions' } });

    suggestLatency.add(res.timings.duration);
    const ok = check(res, {
      'suggest status is 200': (r) => r.status === 200,
      'suggest latency <= 50ms': (r) => r.timings.duration <= 50,
    });
    requestSuccessRate.add(ok);
  }

  // Realistic browsing delay between actions (1-3s)
  sleep(Math.random() * 2 + 1);
}
