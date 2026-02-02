-- Add app_name column to track which application the data came from
ALTER TABLE public.logs ADD COLUMN IF NOT EXISTS app_name TEXT;
