/*
# Create help_requests table (server-written log, private)

1. New Tables
- `help_requests`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `user_message` (text, not null) - the problem the person described
  - `reply` (text, not null) - the guidance SAHAYA AI produced
  - `language` (text, not null) - "en" or "hi"
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `help_requests`.
- NO policies for `anon` or `authenticated`: people describe sensitive
  problems, so the public Data API can neither read nor write this table.
  Only the `sahaya-assist` edge function writes rows, using the service
  role, which bypasses RLS but still needs explicit grants.
- Grant INSERT and SELECT on the table to `service_role` only.

3. Notes
- The table is a private log for improving the service; the frontend never
  queries it directly.
*/

CREATE TABLE IF NOT EXISTS help_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_message text NOT NULL,
  reply text NOT NULL,
  language text NOT NULL CHECK (language IN ('en', 'hi')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE help_requests ENABLE ROW LEVEL SECURITY;

GRANT INSERT, SELECT ON help_requests TO service_role;
