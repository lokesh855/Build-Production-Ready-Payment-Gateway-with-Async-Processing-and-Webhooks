CREATE TABLE payments (
    id VARCHAR(64) PRIMARY KEY,

    order_id VARCHAR(64) NOT NULL,

    merchant_id UUID NOT NULL,

    amount INTEGER NOT NULL CHECK (amount > 0),

    currency VARCHAR(3) NOT NULL DEFAULT 'INR',

    method VARCHAR(20) NOT NULL CHECK (
        method IN ('upi', 'card')
    ),

    status VARCHAR(20) NOT NULL DEFAULT 'created',

    vpa VARCHAR(255),

    card_network VARCHAR(20) CHECK (
        card_network IN ('visa', 'mastercard', 'amex', 'rupay', 'unknown')
    ),

    card_last4 VARCHAR(4),

    error_code VARCHAR(50),

    error_description TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_payments_order
        FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_payments_merchant
        FOREIGN KEY (merchant_id)
        REFERENCES merchants(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_upi_fields
        CHECK (
            (method = 'upi' AND vpa IS NOT NULL AND card_network IS NULL AND card_last4 IS NULL)
            OR
            (method = 'card' AND vpa IS NULL)
        )
);