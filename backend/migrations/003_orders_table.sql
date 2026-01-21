CREATE TABLE orders (
    id VARCHAR(64) PRIMARY KEY,

    merchant_id UUID NOT NULL,

    amount INTEGER NOT NULL CHECK (amount >= 100),

    currency VARCHAR(3) NOT NULL DEFAULT 'INR',

    receipt VARCHAR(255),

    notes JSONB,

    status VARCHAR(20) NOT NULL DEFAULT 'created',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_orders_merchant
        FOREIGN KEY (merchant_id)
        REFERENCES merchants(id)
        ON DELETE RESTRICT
);