INSERT INTO merchants (
    id,
    name,
    email,
    api_key,
    api_secret,
    webhook_secret,
    is_active,
    created_at,
    updated_at
)
VALUES (
    uuid_generate_v4(),
    'Test Merchant',
    'test@example.com',
    'key_test_abc123',
    'secret_test_xyz789',
    'whsec_test_abc123',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;