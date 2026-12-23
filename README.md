# Authentication & Authorization API Testing Project

A hands-on API testing portfolio project using a locally hosted Node.js and Express REST API and Postman. The project covers authentication, role-based authorization, validation, and API security checks.

## Project objectives

- Validate registration, login and protected profile endpoints.
- Verify access permissions for admin and normal users.
- Test positive, negative and security scenarios.
- Document test cases, execution results and defects.

## Tech stack

- Node.js and Express.js
- JWT (jsonwebtoken) and bcryptjs
- JSON file-based user storage
- Helmet, CORS and express-rate-limit
- Postman, Excel and Git/GitHub

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/profile` | Retrieve protected profile |
| PUT | `/api/auth/profile` | Update protected profile |
| GET | `/api/auth/admin` | Admin-only access |
| GET | `/api/auth/user` | User-only access |

## Postman collections

| Collection | Coverage |
|---|---|
| Authentication API – Positive Testing | Registration, login, JWT and profile |
| Authentication API – Negative Testing | Invalid inputs and authentication failures |
| Authorization API – Positive Testing | Admin and user access |
| Authorization API – Negative Testing | Role restrictions and token validation |
| API Security Testing | Security controls and regression |

## API security testing scope

- HTTP method and header security
- Input validation
- Login rate limiting
- Security response headers
- Positive and negative CORS testing
- Sensitive data exposure
- API error handling
- Authentication and JWT token security
- Account enumeration
- Security regression

## Local setup

1. Install Node.js and npm.
2. Open the project folder in a terminal.
3. Install dependencies:

```bash
npm install
```

4. Create a local `.env` file with the required settings:

```env
JWT_SECRET=replace_with_a_strong_local_secret
JWT_EXPIRES_IN=1h
```

5. Start the server:

```bash
npm run dev
```

6. Verify the health endpoint at `http://localhost:3000/api/health`.

## Postman execution

1. Import the exported collection JSON files from the `Postman` folder.
2. Import or configure the required environment variables locally.
3. Set the base URL to `http://localhost:3000` if used by the collection.
4. Run login to obtain a valid token for protected endpoints.
5. Execute the requests and compare actual responses with expected results.
6. Record results and defects in the test execution documentation.

Rate limiting tests should be run separately with a fresh rate-limit window. Postman does not enforce browser CORS restrictions; inspect the response headers.

## Documentation and deliverables

- Postman collection exports
- API test plan
- API test cases
- Test execution and bug report
- Execution screenshots

## Expected response codes

| Status | Typical meaning |
|---|---|
| 200 | Successful request |
| 201 | User created |
| 400 | Invalid request or validation failure |
| 401 | Authentication required or invalid token |
| 403 | Insufficient permissions |
| 404 | Endpoint not found |
| 409 | Duplicate registration |
| 429 | Too many login attempts |

## Security and limitations

This is a local learning project, not a production authentication service. Do not commit `.env`, JWT secrets, live tokens, real credentials or `node_modules/`. Use test data only. The project does not currently implement a logout endpoint. Record actual results separately; expected results do not imply that a test passed.

## Author

API testing portfolio project by Suguna Manoharan.
