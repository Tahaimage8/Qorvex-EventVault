import config from './config/index.js';
import app from './app.js';
import { connectDB } from './config/db.js';
import { initDataBase } from './config/initDB.js';

const PORT = config.port;

const StartServer = async () => {
  try {

    await connectDB();

    await initDataBase();
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);



    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
};

StartServer();
