const mongoose = require('mongoose');

let connection;

function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose);
  }

  if (!connection) {
    const uri = process.env.MONGODB_URL;
    if (!uri) {
      return Promise.reject(new Error('MONGODB_URL must be configured'));
    }

    connection = mongoose.connect(uri).catch((error) => {
      connection = undefined;
      throw error;
    });
  }

  return connection;
}

module.exports = connectDatabase;

