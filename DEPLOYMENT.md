# Cloudflare Workers deployment

This API uses Express and Mongoose. Workers cannot reuse TCP sockets across requests, so the Worker opens an Atlas connection for a request, serializes database-backed requests within each isolate, and closes the connection before responding. The `no_handle_cross_request_promise_resolution` flag supports the serialization queue; it does not permit socket reuse. This design adds connection latency and limits concurrency per isolate, so load-test before relying on it for production traffic.

Use Node.js 22.19 or newer for Wrangler commands. For local development, create `.dev.vars` with `MONGODB_URL` and `JWT_SECRET`. Do not commit `.dev.vars`.

For production, configure `MONGODB_URL` and `JWT_SECRET` as Worker secrets:

```sh
npx wrangler secret put MONGODB_URL
npx wrangler secret put JWT_SECRET
npm run deploy
```

In MongoDB Atlas, use a least-privilege database user and configure Network Access for the Worker's outbound connections. Workers' outbound TCP addresses are not in Cloudflare's standard published IP ranges; verify that Atlas can accept connections from your Worker without broadly exposing the database.

A Wrangler dry-run verifies bundling only. After deployment, test database-backed endpoints and inspect `npx wrangler tail inventory-api --format pretty` for runtime errors.

# Railway/Node.js deployment

Configure these environment variables in the Railway service:

- `MONGODB_URL`: MongoDB Atlas connection string
- `JWT_SECRET`: JWT signing secret
- `PORT`: Railway provides this automatically; the app uses it

Use `npm start` as the start command. The Node entry point connects Mongoose once at startup and keeps the connection pool open between requests. This entry point must not use `src/worker.js` or `cloudflare:node`.

Verify deployment with `https://<railway-domain>/health`. It should return HTTP 200 without requiring authentication.
