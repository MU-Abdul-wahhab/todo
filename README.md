# Todo App Server

## Description

This is a NestJS REST API for a todo application. It supports user registration, email verification, login with JWT access and refresh tokens, Redis-backed refresh token storage, and authenticated CRUD operations for each user's todos. The API uses MongoDB through Mongoose, validates request data with class-validator, and wraps successful responses with a common response message interceptor.

The project uses a local MongoDB database connection at `mongodb://localhost:27017/`. Mail credentials are also required for sending verification/welcome emails:

```env
MAIL_HOST=
MAIL_PORT=
MAIL_SMTP_USERNAME=
MAIL_SMTP_PASSWORD=
MAIL_DEFAULT_EMAIL=
```

## API Endpoints

Base URL prefix: `/api/v1`

Protected endpoints require an `Authorization: Bearer <accessToken>` header. Public endpoints are marked below.

### App

| Method | Endpoint | Auth | Description | HttpExceptions |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1` | Required | Returns the basic `Hello World!` health/default response. | `UnauthorizedException`: missing, invalid, or expired access token. |

### Auth

| Method | Endpoint | Auth | Description | HttpExceptions |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/sign-up` | Public | Creates a new user, hashes the password, creates an email verification token, and queues the welcome/verification email. | `BadRequestException`: request body validation fails, such as invalid email, invalid mobile number, invalid gender, missing required fields, or length rules failing. `ConflictException`: a user already exists with the same email or mobile number. |
| `POST` | `/api/v1/auth/login` | Public | Logs in a verified user and returns an access token, refresh token, and user details without sensitive fields. | `BadRequestException`: request body validation fails, the email/password is missing or invalid, the user does not exist, the user has no password, or the password is incorrect. `UnauthorizedException`: the email exists but has not been verified yet. |
| `POST` | `/api/v1/auth/refresh-token` | Required | Validates the stored refresh token from Redis and returns a new access token and refresh token. | `BadRequestException`: request body validation fails, such as missing refresh token or a value that is not a JWT; also thrown when the authenticated user id no longer exists. `UnauthorizedException`: missing, invalid, or expired access token; also thrown when the refresh token is missing from Redis or does not match the submitted refresh token. |
| `GET` | `/api/v1/auth/verify-email?token=<token>` | Public | Verifies a user's email address using the email verification token. | `BadRequestException`: query validation fails, the token is invalid, the token time is missing, or the token has expired. `ConflictException`: the email address has already been verified. |

### Todos

| Method | Endpoint | Auth | Description | HttpExceptions |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/todos` | Required | Returns all todos that belong to the authenticated user. | `UnauthorizedException`: missing, invalid, or expired access token. |
| `POST` | `/api/v1/todos` | Required | Creates a todo for the authenticated user. | `BadRequestException`: request body validation fails, such as missing title, title length outside 5-20 characters, description length outside 10-100 characters, or extra fields; also thrown when the same user already has a todo with the same title. `UnauthorizedException`: missing, invalid, or expired access token; also thrown when the authenticated user id no longer exists. |
| `PATCH` | `/api/v1/todos/:id/done` | Required | Toggles the `done` status of a todo owned by the authenticated user. | `BadRequestException`: `id` route parameter is not a valid MongoDB ObjectId. `UnauthorizedException`: missing, invalid, or expired access token. `NotFoundException`: no todo exists for that id and authenticated user. |
| `PUT` | `/api/v1/todos/:id` | Required | Updates the title and/or description of a todo owned by the authenticated user. | `BadRequestException`: `id` route parameter is not a valid MongoDB ObjectId; request body validation fails; neither title nor description is provided; the new title is the same as the old title; or the new description is the same as the old description. `UnauthorizedException`: missing, invalid, or expired access token. `NotFoundException`: no todo exists for that id and authenticated user. |
| `DELETE` | `/api/v1/todos/:id` | Required | Deletes a todo owned by the authenticated user. | `BadRequestException`: `id` route parameter is not a valid MongoDB ObjectId. `UnauthorizedException`: missing, invalid, or expired access token. `NotFoundException`: no todo exists for that id and authenticated user. |

## Project setup

```bash
$ pnpm install
```

## Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## Run tests

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov
```
