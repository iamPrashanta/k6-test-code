import http from "k6/http";
import { check, sleep } from "k6";
import { Counter, Rate } from "k6/metrics";

export const options = {
  stages: [
    { duration: "30s", target: 50 },
    { duration: "1m", target: 50 },
    { duration: "30s", target: 0 },
  ],
};

const url = "https://website.in/tech/api/test";
const headers = {
  accept: "application/json",
  "Content-Type": "application/json",
  "api-key": "<YOUR-API-KEY>",
};

const payload = JSON.stringify({
  body: "KJHGFGHJKJHGHJK65458998JHFGKJHGFGJKJHGHJK",
});

const successfulRequests = new Counter("successful_requests");
const failedRequests = new Counter("failed_requests");
const transactionRate = new Rate("transaction_rate");
let startTime = new Date().getTime();

export default function () {
  const res = http.post(url, payload, { headers });

  const success = check(res, {
    "is status 200": (r) => r.status === 200,
    "is JSON": (r) => r.headers["Content-Type"] === "application/json",
  });

  if (success) {
    successfulRequests.add(1);
    transactionRate.add(1);
  } else {
    failedRequests.add(1);
  }

  const currentTime = new Date().getTime();
  const elapsedSeconds = (currentTime - startTime) / 1000;
  const tps = (successfulRequests.value / elapsedSeconds).toFixed(2);
  const tpm = (tps * 60).toFixed(2);

  console.log(
    `TPS: ${tps} | TPM: ${tpm} | Successful: ${successfulRequests.value} | Failed: ${failedRequests.value}`
  );

  sleep(1);
}
