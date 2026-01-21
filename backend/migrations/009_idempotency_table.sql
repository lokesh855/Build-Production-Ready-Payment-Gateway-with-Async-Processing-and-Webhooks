CREATE TABLE idempotency_keys (
    key VARCHAR(255) NOT NULL,
    merchant_id UUID NOT NULL,
    response JSONB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,

    PRIMARY KEY (key, merchant_id),

    CONSTRAINT idempotency_keys_merchant_fk
        FOREIGN KEY (merchant_id)
        REFERENCES merchants(id)
        ON DELETE CASCADE
);
