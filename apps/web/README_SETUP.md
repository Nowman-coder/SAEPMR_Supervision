# FlexiTrip Demo Setup

## Environment
1. Copy `apps/web/.env.example` to `apps/web/.env.local`.
2. Fill in specific Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **DO NOT** use the Service Role key in the frontend.

## Database Setup
1. Apply the full SQL schema from `apps/api/db/schema.sql` to your Supabase SQL Editor.
   - This includes Table definitions, RLS policies, and RPC functions (`init_checkin`, `advance_checkin_step`, `wallet_topup`, `wallet_debit`).
2. **Smooth Demo Tip**: In Supabase Dashboard > Authentication > Providers > Email, disable "Confirm email" to allow immediate login after signup.

## User Creation
1. Go to Supabase Auth > Users.
2. Create users (Sign Up) manually or via the app.
3. **Important**: Assign roles via User Metadata or update the `profiles` table manually if needed (though the app handles signup with metadata).
   - Traveler: `{"role": "traveler", "full_name": "Alice Traveler"}`
   - Agent: `{"role": "agent", "full_name": "Bob Agent"}`
   - Admin: `{"role": "admin", "full_name": "Charlie Admin"}`
4. To test Agent Dashboard, you MUST log in with a user having `role: 'agent'` or `role: 'admin'`.

## Running
1. `cd apps/web`
2. `npm install`
3. `npm run dev`
