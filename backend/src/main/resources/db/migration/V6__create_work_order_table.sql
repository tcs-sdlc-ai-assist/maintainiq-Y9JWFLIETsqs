CREATE TABLE work_order (
    id                  BIGSERIAL       PRIMARY KEY,
    location_id         BIGINT          REFERENCES location(id),
    asset_id            BIGINT          REFERENCES asset(id),
    category            VARCHAR(50),
    urgency             VARCHAR(20)     CHECK (urgency IN ('LOW','MEDIUM','HIGH','CRITICAL')),
    description         TEXT            NOT NULL,
    status              VARCHAR(20)     DEFAULT 'OPEN' CHECK (status IN ('OPEN','ASSIGNED','IN_PROGRESS','PAUSED','CLOSED')),
    assigned_to         BIGINT,
    priority            INT             DEFAULT 0,
    requester_id        BIGINT          NOT NULL,
    sla_due_date        TIMESTAMP,
    closed_at           TIMESTAMP,
    escalation_reason   TEXT,
    version             INT             DEFAULT 0,
    created_at          TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_work_order_status ON work_order(status);
CREATE INDEX idx_work_order_assigned_to ON work_order(assigned_to);
CREATE INDEX idx_work_order_sla_due_date ON work_order(sla_due_date);
CREATE INDEX idx_work_order_asset_closed ON work_order(asset_id, closed_at);
