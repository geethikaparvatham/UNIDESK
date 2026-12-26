import mongoose from 'mongoose';

// Connection lifecycle logging (Module 8: MongoDB-Node.js integration)
mongoose.connection.on('disconnected', () => {
  console.warn('[UniDesk DB] MongoDB disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error(`[UniDesk DB] MongoDB runtime error: ${err.message}`);
});

export async function connectDB() {
  const uri = process.env.MONGO_URI || '';

  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster>')) {
    console.warn(
      '[UniDesk DB] MONGO_URI is not configured yet in backend/.env. ' +
        'Add your MongoDB Atlas connection string to enable the UniDesk database.'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      dbName: 'UniDesk',
    });
    console.log(`[UniDesk DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (error) {
    console.error(`[UniDesk DB] Connection failed: ${error.message}`);
    return false;
  }
}
