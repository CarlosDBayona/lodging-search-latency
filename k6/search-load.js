import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    search_load: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '30s', target: 20 },
        { duration: '1m', target: 50 },
        { duration: '30s', target: 0 },
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    http_req_duration: ['p(50)<400', 'p(95)<800', 'p(99)<1200'],
    http_req_failed: ['rate<0.01'],
  },
};

const cities = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Lisboa'];

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomDate(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export default function () {
  const city = randomFrom(cities);
  const checkIn = randomDate(3 + Math.floor(Math.random() * 15));
  const checkOut = randomDate(20 + Math.floor(Math.random() * 15));
  const capacity = 1 + Math.floor(Math.random() * 4);
  const maxPrice = 90 + Math.floor(Math.random() * 180);

  const url = `http://localhost:3000/search?city=${encodeURIComponent(city)}&checkIn=${checkIn}&checkOut=${checkOut}&capacity=${capacity}&maxPrice=${maxPrice}`;
  const response = http.get(url);

  let parsedBody;
  try {
    parsedBody = response.body ? JSON.parse(response.body) : null;
  } catch (_error) {
    parsedBody = null;
  }

  check(response, {
    'status is 200': (r) => r.status === 200,
    'response has count': (r) => r.status === 200 && parsedBody !== null && typeof parsedBody.count === 'number',
  });

  sleep(1);
}
