CREATE TABLE report_export (
    id              BIGSERIAL       PRIMARY KEY,
    report_type     VARCHAR(50)     NOT NULL,
    format          VARCHAR(10)     NOT NULL,
    url             VARCHAR(500),
    requested_by    BIGINT,
    requested_at    TIMESTAMP       DEFAULT CURRENT_TIMESTAMP
);
