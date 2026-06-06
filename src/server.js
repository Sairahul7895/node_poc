const app = require('./app');
const pool = require('./config/db');

const PORT = Number(process.env.PORT || 3000);

const startServer = async () => {
    try {
        await pool.query('SELECT 1');
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        confirm.error('Failed to connect to PostgreSQL:', error.message);
        process.exit(1);
    }
};

startServer();