const logger = require('./logger');

const processPayment = (details = {}, reqLog) => {
  const log = reqLog || logger;
  const startMs = Date.now();
  log.info("payment.started", { orderId: details.orderId || 8841 });

  // Simulate payment processing
  setTimeout(() => {
    const waitMs = Date.now() - startMs;
    log.info("payment.completed", { orderId: details.orderId || 8841, waitMs });
  }, 500);
};

module.exports = { processPayment };

