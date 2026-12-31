# Phase 1 API

## Health

`GET /api/health`

## Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`

Both login and registration return a JWT. Send it to protected endpoints as `Authorization: Bearer <token>`.

## Dashboard

- `GET /api/dashboard`

Requires authentication and a school account.
