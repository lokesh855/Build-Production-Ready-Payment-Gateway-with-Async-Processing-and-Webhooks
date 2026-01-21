CREATE INDEX idx_orders_merchant_id ON orders (merchant_id);
CREATE INDEX idx_payments_order_id ON payments (order_id);
CREATE INDEX idx_payments_status ON payments (status);
CREATE INDEX idx_refunds_payment_id ON refunds (payment_id);
CREATE INDEX idx_webhook_logs_merchant_id ON webhook_logs (merchant_id);
CREATE INDEX idx_webhook_logs_status ON webhook_logs (status);
CREATE INDEX idx_webhook_logs_next_retry_pending ON webhook_logs (next_retry_at) WHERE status = 'pending';
