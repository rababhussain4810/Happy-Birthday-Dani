const SUPABASE_URL = "https://kjyrnifipfzaebpbsqjm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_t7YUBg-kTDtuolJe5GvATQ_o6JQh3Vk";

window.archiveSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
