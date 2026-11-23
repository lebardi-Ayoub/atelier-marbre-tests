import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.05'],
  },
};

const BASE_URL = 'http://localhost:8000/api';

export default function () {
  const loginRes = http.post(`${BASE_URL}/login`,
    JSON.stringify({ email: 'ahmed3amar08@gmail.com', password: '123456' }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(loginRes, {
    'login status 200': (r) => r.status === 200,
    'token present': (r) => r.json('token') !== undefined,
  });

  sleep(1);
}