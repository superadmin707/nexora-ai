const SUPABASE_URL = "https://jnfqrzcmusfipcamxvtl.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_Cfb_aPBK6vQ2OgxdGf4Tdg_If8dWyzl";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

window.supabaseClient = supabaseClient;