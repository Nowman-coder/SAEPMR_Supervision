import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

// No need to manually pass URL/KEY if they are in .env.local as NEXT_PUBLIC_SUPABASE_URL/ANON_KEY
// auth-helpers-nextjs createClientComponentClient() picks them up automatically.
export const supabase = createClientComponentClient();
