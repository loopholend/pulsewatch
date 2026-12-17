ALTER TABLE alert_history
    ADD COLUMN IF NOT EXISTS error_message TEXT;
