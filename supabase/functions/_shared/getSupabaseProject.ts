export const getSupabaseProject = (supabaseUrl: string) =>
  new URL(supabaseUrl).hostname.split('.')[0];
