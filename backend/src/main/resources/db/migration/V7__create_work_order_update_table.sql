CREATE TABLE work_order_update (
    id                  BIGSERIAL   PRIMARY KEY,
    work_order_id       BIGINT      NOT NULL REFERENCES work_order(id) ON DELETE CASCADE,
    labor_time_minutes  INT,
    parts_used          JSONB       DEFAULT '[]',
    work_performed      TEXT,
    photos              JSONB       DEFAULT '[]',
    completion_notes    TEXT,
    draft               BOOLEAN     DEFAULT FALSE,
    updated_by          BIGINT,
    saved_at            TIMESTAMP   DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_work_order_update_work_order_id ON work_order_update(work_order_id);
