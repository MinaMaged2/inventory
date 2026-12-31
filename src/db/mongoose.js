const mongoose = require('mongoose');

let requestQueue = Promise.resolve();

async function connectDatabase() {
  const uri = process.env.MONGODB_URL;
  if (!uri) {
    throw new Error('MONGODB_URL must be configured');
  }

  await mongoose.connect(uri);
  return mongoose.connection;
}

async function disconnectDatabase() {
  await mongoose.disconnect();
}

async function acquireDatabase() {
  const uri = process.env.MONGODB_URL;
  if (!uri) {
    throw new Error('MONGODB_URL must be configured');
  }

  let unlock;
  const requestLock = new Promise((resolve) => {
    unlock = resolve;
  });
  const previousRequest = requestQueue;
  requestQueue = previousRequest.then(
    () => requestLock,
    () => requestLock,
  );

  await previousRequest;

  try {
    await mongoose.connect(uri);
  } catch (error) {
    try {
      await mongoose.disconnect();
    } finally {
      unlock();
    }
    throw error;
  }

  let released = false;
  return async function releaseDatabase() {
    if (released) {
      return;
    }

    released = true;
    try {
      await mongoose.disconnect();
    } finally {
      unlock();
    }
  };
}

module.exports = acquireDatabase;
module.exports.connectDatabase = connectDatabase;
module.exports.disconnectDatabase = disconnectDatabase;

