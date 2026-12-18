-- Removes only the single test enquiry sent on 2026-12-18 to check the
-- advertising email alert. Matches its exact text; touches nothing else.
DELETE FROM reports WHERE type = 'advertise' AND email = 'nimonas.resources@gmail.com'
  AND details = 'TEST from Claude: checking the email alert works. You can ignore or delete this report.';
