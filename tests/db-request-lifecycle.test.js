const assert = require('node:assert/strict');
const test = require('node:test');
const mongoose = require('mongoose');
const acquireDatabase = require('../src/db/mongoose');

test('serializes database requests and disconnects after each lease', async () => {
  const originalUri = process.env.MONGODB_URL;
  const originalConnect = mongoose.connect;
  const originalDisconnect = mongoose.disconnect;
  let activeConnections = 0;
  let maximumConnections = 0;
  let connectCount = 0;
  let disconnectCount = 0;

  process.env.MONGODB_URL = 'mongodb://test.invalid/inventory';
  mongoose.connect = async () => {
    connectCount += 1;
    activeConnections += 1;
    maximumConnections = Math.max(maximumConnections, activeConnections);
  };
  mongoose.disconnect = async () => {
    disconnectCount += 1;
    activeConnections -= 1;
  };

  try {
    await Promise.all(
      Array.from({ length: 3 }, async () => {
        const release = await acquireDatabase();
        await new Promise((resolve) => setTimeout(resolve, 5));
        await release();
      }),
    );

    assert.equal(maximumConnections, 1);
    assert.equal(activeConnections, 0);
    assert.equal(connectCount, 3);
    assert.equal(disconnectCount, 3);
  } finally {
    mongoose.connect = originalConnect;
    mongoose.disconnect = originalDisconnect;
    if (originalUri === undefined) {
      delete process.env.MONGODB_URL;
    } else {
      process.env.MONGODB_URL = originalUri;
    }
  }
});

test('health endpoint responds without starting a database lease', async () => {
  delete globalThis.__CLOUDFLARE_WORKER__;
  const app = require('../src/app');
  const server = app.listen(0, '127.0.0.1');

  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const port = server.address().port;
    const response = await fetch(`http://127.0.0.1:${port}/health`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      status: 'ok',
      runtime: 'node',
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
