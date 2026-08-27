const express = require('express');
const router = express.Router();
const { queryDb } = require('../db');
const logger = require('../logger');

router.get('/', async (req, res) => {
  const log = req.log || logger;
  log.info("orders.fetch.start");
  try {
    const result = await queryDb('SELECT * FROM orders', [], log);
    log.info("orders.fetch.success", { count: result.rows.length });
    res.json(result.rows);
  } catch (err) {
    log.error("orders.fetch.failed", { error: err.message });
    res.status(500).send('Error fetching orders');
  }
});

router.post('/', async (req, res) => {
  const log = req.log || logger;
  const { product_id, quantity, customer_id } = req.body || {};
  log.info("order.create.start", { product_id, quantity, customer_id });

  if (!product_id || !quantity || !customer_id) {
    const missing = [];
    if (!product_id) missing.push('product_id');
    if (!quantity) missing.push('quantity');
    if (!customer_id) missing.push('customer_id');

    log.warn("order.create.validation_failed", { missingFields: missing });
    return res.status(400).send('Missing fields');
  }

  try {
    const result = await queryDb(
      'INSERT INTO orders (product_id, quantity, customer_id) VALUES ($1, $2, $3) RETURNING *',
      [product_id, quantity, customer_id],
      log
    );
    const newOrder = result.rows[0];
    log.info("order.create.success", { orderId: newOrder.id, product_id, customer_id });
    res.status(201).json(newOrder);
  } catch (err) {
    log.error("order.create.failed", { error: err.message });
    res.status(500).send('Error creating order');
  }
});

module.exports = router;

