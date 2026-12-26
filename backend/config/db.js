import mongoose from 'mongoose';

// Connection lifecycle logging (Module 8: MongoDB-Node.js integration)
mongoose.connection.on('disconnected', () => {
  console.warn('[UniDesk DB] MongoDB disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error(`[UniDesk DB] MongoDB runtime error: ${err.message}`);
});

let pendingConnection = null;
export let lastDbError = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    lastDbError = null;
    return true;
  }
  if (pendingConnection) {
    return pendingConnection;
  }

  const uri = process.env.MONGO_URI || '';

  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster>')) {
    lastDbError = 'MONGO_URI is missing or still uses placeholder text.';
    console.warn(
      '[UniDesk DB] MONGO_URI is not configured yet. ' +
        'Add your MongoDB Atlas connection string to enable the UniDesk database.'
    );
    return false;
  }

  pendingConnection = mongoose
    .connect(uri, {
      dbName: 'UniDesk',
      serverSelectionTimeoutMS: 8000,
    })
    .then((conn) => {
      lastDbError = null;
      console.log(`[UniDesk DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return true;
    })
    .catch((error) => {
      lastDbError = String(error.message || 'Unknown error').replace(
        /mongodb(\+srv)?:\/\/\S+/gi,
        '[redacted]'
      );
      console.error(`[UniDesk DB] Connection failed: ${lastDbError}`);
      return false;
    })
    .finally(() => {
      pendingConnection = null;
    });

  return pendingConnection;
}
