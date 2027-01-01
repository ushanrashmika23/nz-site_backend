# ContactInquiry Endpoint Test Results

- **Date:** 2027-01-01T17:28:44Z
- **Command:** `npx tsx --test test/contact-inquiry.test.ts`
- **Status:** PASSED (`6 / 6` tests passed, `0` failed)

## Summary

| # | Test Case | Expected | Result | Duration |
| --- | --- | --- | --- | --- |
| 1 | `POST /api/v1/inquiries` returns 400 on invalid payload | `400` Validation failed | PASS | 380.17 ms |
| 2 | `POST /api/v1/inquiries` creates a new inquiry | `201` with `id`, `isReplied: false`, `repliedAt: null` | PASS | 1232.59 ms |
| 3 | `GET /api/v1/inquiries` lists inquiries and supports `?isReplied` filter | `200` with created record | PASS | 42.28 ms |
| 4 | `GET /api/v1/inquiries/:id` returns the inquiry and 404 for unknown ID | `200` / `404` | PASS | 13.33 ms |
| 5 | `PATCH /api/v1/inquiries/:id` updates fields and auto-sets `repliedAt` | `200` with `isReplied: true`, non-null `repliedAt` | PASS | 126.82 ms |
| 6 | `DELETE /api/v1/inquiries/:id` deletes the inquiry | `200` deleted, subsequent `GET` returns `404` | PASS | 137.07 ms |

## Raw Test Output

```text
POST /api/v1/inquiries 400 300.201 ms - 314
▶ ContactInquiry CRUD endpoints (/api/v1/inquiries)
  ✔ POST /api/v1/inquiries returns 400 on invalid payload (380.169ms)
POST /api/v1/inquiries 201 1218.632 ms - 322
  ✔ POST /api/v1/inquiries creates a new inquiry (1232.5925ms)
GET /api/v1/inquiries 200 21.352 ms - 326
GET /api/v1/inquiries?isReplied=false 200 11.724 ms - 326
  ✔ GET /api/v1/inquiries lists inquiries and supports ?isReplied filter (42.2818ms)
GET /api/v1/inquiries/cmyd9odqk0000x8wol7b242qn 200 5.968 ms - 322
GET /api/v1/inquiries/nonexistent-id 404 1.372 ms - 37
  ✔ GET /api/v1/inquiries/:id returns the inquiry and 404 for unknown ID (13.3282ms)
PATCH /api/v1/inquiries/cmyd9odqk0000x8wol7b242qn 200 123.153 ms - 339
  ✔ PATCH /api/v1/inquiries/:id updates fields and auto-sets repliedAt (126.8194ms)
DELETE /api/v1/inquiries/cmyd9odqk0000x8wol7b242qn 200 129.132 ms - 49
GET /api/v1/inquiries/cmyd9odqk0000x8wol7b242qn 404 1.767 ms - 37
  ✔ DELETE /api/v1/inquiries/:id deletes the inquiry (137.072ms)
✔ ContactInquiry CRUD endpoints (/api/v1/inquiries) (1936.1071ms)
ℹ tests 6
ℹ suites 1
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 5281.7211
```
