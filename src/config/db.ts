import pg from 'pg';
import config from './index.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.connectionString,
});

export const connectDB = async (): Promise<void> => {
  try {
    const client = await pool.connect();
    console.log('✅  Database connected successfully');
    client.release();
  } catch (error) {
    console.error('❌ Database connection error:', error);
  }
};

export default pool;
