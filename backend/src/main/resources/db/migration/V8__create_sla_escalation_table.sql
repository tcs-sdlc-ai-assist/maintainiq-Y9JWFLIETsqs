CREATE TABLE sla_escalation (
    id                  BIGSERIAL   PRIMARY KEY,
    work_order_id       BIGINT      NOT NULL REFERENCES work_order(id),
    breached            BOOLEAN     DEFAULT FALSE,
    escalation_reason   TEXT,
    escalated_at        TIMESTAMP,
    resolved_at         TIMESTAMP,
    manager_id          BIGINT
);

CREATE INDEX idx_sla_escalation_work_order_id ON sla_escalation(work_order_id);
CREATE INDEX idx_sla_escalation_breached ON sla_escalation(breached);
