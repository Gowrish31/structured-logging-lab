const express = require('express');
const crypto = require('crypto');
const logger = require('./logger');
const { connectDb } = require('./db');
const ordersRouter = require('./routes/orders');
const { processPayment } = require('./payment');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Request Correlation ID and Structured Logging Middleware
app.use((req, res, next) => {
  req.id = req.headers['x-request-id'] || crypto.randomUUID();
  req.log = logger.child({ reqId: req.id });

  const startTime = Date.now();
  req.log.info("http.request.received", {
    method: req.method,
    url: req.originalUrl || req.url
  });

  res.on('finish', () => {
    const durationMs = Date.now() - startTime;
    req.log.info("http.request.completed", {
      method: req.method,
      url: req.originalUrl || req.url,
      statusCode: res.statusCode,
      durationMs
    });
  });

  next();
});

logger.info("server.startup", { environment: process.env.NODE_ENV || 'development' });

connectDb();

app.get('/', (req, res) => {
  req.log.info("health.check.success");
  res.send('Orders API is running');
});

app.use('/orders', ordersRouter);

app.post('/payments', (req, res) => {
  const { orderId } = req.body || {};
  req.log.info("payment.request_received", { orderId: orderId || 8841 });
  processPayment({ orderId }, req.log);
  res.send('Payment processed');
});

app.get('/simulate-error', (req, res) => {
  req.log.error("simulation.error_triggered", {
    error: "Simulated internal server error",
    statusCode: 500,
    path: "/simulate-error"
  });
  res.status(500).send('Internal Server Error');
});

app.listen(port, () => {
  logger.info("server.listening", { port });
});

