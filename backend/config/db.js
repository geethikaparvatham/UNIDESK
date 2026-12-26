import mongoose from 'mongoose';

// Connection lifecycle logging (Module 8: MongoDB-Node.js integration)
mongoose.connection.on('disconnected', () => {
  console.warn('[UniDesk DB] MongoDB disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error(`[UniDesk DB] MongoDB runtime error: ${err.message}`);
});

let pendingConnection = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return true;
  }
  if (pendingConnection) {
    return pendingConnection;
  }

  const uri = process.env.MONGO_URI || '';

  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster>')) {
    console.warn(
      '[UniDesk DB] MONGO_URI is not configured yet in backend/.env. ' +
        'Add your MongoDB Atlas connection string to enable the UniDesk database.'
    );
    return false;
  }

  pendingConnection = mongoose
    .connect(uri, {
      dbName: 'UniDesk',
    })
    .then((conn) => {
      console.log(`[UniDesk DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return true;
    })
    .catch((error) => {
      console.error(`[UniDesk DB] Connection failed: ${error.message}`);
      return false;
    })
    .finally(() => {
      pendingConnection = null;
    });

  return pendingConnection;
}
