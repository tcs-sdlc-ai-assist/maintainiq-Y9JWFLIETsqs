-- Seed default admin user (password: admin123)
INSERT INTO app_user (username, email, password_hash, role, enabled)
VALUES ('admin', 'admin@maintainiq.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', TRUE);
