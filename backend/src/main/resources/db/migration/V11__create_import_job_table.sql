CREATE TABLE import_job (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::VARCHAR,
    user_id         BIGINT          NOT NULL,
    status          VARCHAR(20)     DEFAULT 'PENDING' CHECK (status IN ('PENDING','PROCESSING','COMPLETED','FAILED')),
    started_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    completed_at    TIMESTAMP
);

CREATE INDEX idx_import_job_user_id ON import_job(user_id);
