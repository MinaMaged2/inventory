# Cloudflare Workers deployment

This API uses Express and Mongoose. Wrangler runs the Express app through the Workers Node.js HTTP adapter, and MongoDB connections are opened when a request arrives.

Use Node.js 22.19 or newer for Wrangler commands.

## Local Worker development

1. Copy `.dev.vars.example` to `.dev.vars`.
2. Replace its placeholders with your MongoDB Atlas connection string and a strong `JWT_SECRET`.
3. Run `npm run dev:worker`.

Do not commit `.dev.vars` or put production credentials in `wrangler.toml`.

## Configure production

1. In MongoDB Atlas, create a database user with only the permissions this API needs. Use the Atlas `mongodb+srv://` connection string for `MONGODB_URL`.
2. Configure Atlas Network Access to allow the Worker's outbound connections. Cloudflare Workers TCP sockets use outbound addresses that are not in Cloudflare's standard published IP ranges. Confirm the Atlas allowlist/network setup works for your Cloudflare account before relying on the production deployment; do not expose the database broadly just to bypass an allowlist.
3. Add the values as Worker secrets:

   ```sh
   npx wrangler secret put MONGODB_URL
   npx wrangler secret put JWT_SECRET
   ```

4. Deploy:

   ```sh
   npm run deploy
   ```

The Worker is configured in `wrangler.toml`. Its Mongoose alias selects the Node entry point rather than Mongoose's browser bundle. The compatibility date and Node.js compatibility support Express and the MongoDB driver's TCP connections.
