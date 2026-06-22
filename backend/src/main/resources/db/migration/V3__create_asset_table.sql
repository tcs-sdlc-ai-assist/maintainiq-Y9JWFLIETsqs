CREATE TABLE asset (
    id                      BIGSERIAL       PRIMARY KEY,
    name                    VARCHAR(100)    NOT NULL,
    serial_number           VARCHAR(100)    UNIQUE NOT NULL,
    location_id             BIGINT          REFERENCES location(id),
    warranty_date           DATE,
    criticality             VARCHAR(20)     CHECK (criticality IN ('LOW','MEDIUM','HIGH','CRITICAL')),
    service_interval_days   INT,
    version                 INT             DEFAULT 0,
    created_at              TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP       DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_asset_location_id ON asset(location_id);
CREATE INDEX idx_asset_serial_number ON asset(serial_number);
