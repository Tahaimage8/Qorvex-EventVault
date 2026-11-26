import config from './config/index.js';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = config.port;

const StartServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
};

StartServer();
