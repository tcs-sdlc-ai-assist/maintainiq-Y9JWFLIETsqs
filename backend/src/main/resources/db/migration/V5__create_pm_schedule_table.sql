CREATE TABLE pm_schedule (
    id              BIGSERIAL   PRIMARY KEY,
    asset_id        BIGINT      NOT NULL REFERENCES asset(id) ON DELETE CASCADE,
    start_date      DATE        NOT NULL,
    interval_days   INT         NOT NULL,
    checklist_id    BIGINT      REFERENCES checklist(id),
    next_due_date   DATE        NOT NULL,
    version         INT         DEFAULT 0,
    created_at      TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP   DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_pm_schedule_asset_id ON pm_schedule(asset_id);
CREATE INDEX idx_pm_schedule_next_due_date ON pm_schedule(next_due_date);
