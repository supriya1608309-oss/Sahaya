/*
# Revoke default public grants on help_requests

1. Modified Tables
- `help_requests`: removes the blanket SELECT/INSERT/UPDATE/DELETE grants
  that Postgres gives to `anon` and `authenticated` by default. RLS with no
  policies already blocks all rows, but defense in depth: with no grants the
  public Data API cannot touch the table at all.

2. Security
- No public role keeps any privilege on the table.
- The `service_role` INSERT/SELECT grant from the previous migration stays,
  which is what the `sahaya-assist` edge function uses to log exchanges.
*/

REVOKE ALL ON help_requests FROM anon, authenticated;
