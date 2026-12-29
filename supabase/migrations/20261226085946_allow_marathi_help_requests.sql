/*
# Allow Marathi in help_requests

1. Modified Tables
- `help_requests`: the `language` column's CHECK constraint only allowed
  'en' and 'hi'. SAHAYA AI now supports Marathi ('mr'), so exchanges logged
  in Marathi were rejected. The constraint is extended to 'en', 'hi', 'mr'
  via a new CHECK; existing rows all satisfy it, so the swap is safe.

2. Security
- No policy or grant changes; the table stays private (service role only).
*/

ALTER TABLE help_requests DROP CONSTRAINT help_requests_language_check;
ALTER TABLE help_requests ADD CONSTRAINT help_requests_language_check
  CHECK (language IN ('en', 'hi', 'mr'));
