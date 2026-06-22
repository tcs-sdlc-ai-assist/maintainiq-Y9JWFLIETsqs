CREATE TABLE attachment (
    id              BIGSERIAL       PRIMARY KEY,
    work_order_id   BIGINT          NOT NULL REFERENCES work_order(id) ON DELETE CASCADE,
    file_url        VARCHAR(500)    NOT NULL,
    file_type       VARCHAR(50),
    scanned         BOOLEAN         DEFAULT FALSE,
    access_control  VARCHAR(50)     DEFAULT 'PRIVATE',
    uploaded_by     BIGINT,
    uploaded_at     TIMESTAMP       DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_attachment_work_order_id ON attachment(work_order_id);
