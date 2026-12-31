const app = require('./app');
const { connectDatabase, disconnectDatabase } = require('./db/mongoose');

const port = process.env.PORT || 8080;

async function startServer() {
  try {
    await connectDatabase();
    const server = app.listen(port, () => {
      console.log('server is running ' + port);
    });

    const shutdown = async () => {
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);
  } catch (error) {
    console.error('Unable to start the server', {
      name: error && error.name,
      code: error && error.code,
      message: error && error.message,
    });
    process.exit(1);
  }
}

startServer();