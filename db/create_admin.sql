-- ============================================================================
-- CREATE ADMIN USER
-- ============================================================================
-- Run this AFTER you have created a user in Supabase Authentication
--
-- Steps:
-- 1. Go to Supabase Dashboard → Authentication → Users
-- 2. Click "Add User" → Create New User
-- 3. Enter email and password
-- 4. Copy the UUID (first column) of the new user
-- 5. Replace 'YOUR-UUID-HERE' below with the copied UUID
-- 6. Replace email with the same email you used
-- 7. Run this SQL in Supabase SQL Editor
-- ============================================================================

INSERT INTO public.admins (auth_uid, email) 
VALUES (
  'YOUR-UUID-HERE',           -- Replace with actual UUID from Auth
  'admin@example.com'         -- Replace with actual email
);

-- ============================================================================
-- VERIFY ADMIN WAS CREATED
-- ============================================================================
-- Run this to confirm the admin was added:

-- SELECT * FROM public.admins;

-- ============================================================================
-- ADD ADDITIONAL ADMINS (if needed)
-- ============================================================================
-- Just copy and modify the INSERT statement above for each new admin user.
-- Each admin needs a separate Auth user first.
