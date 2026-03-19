import app from './app';
import { config } from './config/config';
import { testConnection } from './config/database';
import logger from './utils/logger';

// Import models to initialize them
import './models/User';
import './models/Partner';
import './models/Donation';

const startServer = async (): Promise<void> => {
  try {
    // Test database connection
    await testConnection();

    // Start server
    const server = app.listen(config.PORT, () => {
      logger.info(`🚀 Focus PMS Staff Portal Backend running on port ${config.PORT}`);
      logger.info(`📊 Environment: ${config.NODE_ENV}`);
      logger.info(`🔗 API Base URL: ${config.API_BASE_URL}`);
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);
      server.close(() => {
        logger.info('Server closed. Exiting process.');
        process.exit(0);
      });

      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
