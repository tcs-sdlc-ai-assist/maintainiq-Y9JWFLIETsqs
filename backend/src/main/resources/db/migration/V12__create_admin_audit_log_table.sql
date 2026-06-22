CREATE TABLE admin_audit_log (
    id          BIGSERIAL       PRIMARY KEY,
    user_id     BIGINT          NOT NULL,
    action      VARCHAR(100)    NOT NULL,
    entity      VARCHAR(100)    NOT NULL,
    entity_id   BIGINT,
    timestamp   TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    details     JSONB
);

CREATE INDEX idx_admin_audit_log_user_id ON admin_audit_log(user_id);
CREATE INDEX idx_admin_audit_log_timestamp ON admin_audit_log(timestamp);
