const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

/**
 * Starts a persistent local MongoDB server bound to 127.0.0.1:27017
 * storing data in server/.mongodb-data so MongoDB Compass and the Express API
 * can connect to mongodb://127.0.0.1:27017/bookmystay seamlessly.
 */
const startLocalMongo = async () => {
  const dbPath = path.resolve(__dirname, '../.mongodb-data');
  fs.mkdirSync(dbPath, { recursive: true });

  const mongod = await MongoMemoryServer.create({
    instance: {
      ip: '127.0.0.1',
      port: 27017,
      dbName: 'bookmystay',
      dbPath,
      storageEngine: 'wiredTiger',
    },
  });

  console.log(`Local MongoDB running at: ${mongod.getUri()}bookmystay`);
  console.log(`Persistent data directory: ${dbPath}`);
  console.log('Connect in MongoDB Compass using: mongodb://127.0.0.1:27017/bookmystay');

  const shutdown = async () => {
    console.log('\nStopping local MongoDB...');
    await mongod.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startLocalMongo().catch((err) => {
  console.error('Failed to start local MongoDB:', err);
  process.exit(1);
});
