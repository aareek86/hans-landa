import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mbtgantyqaogffbqjwpm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1idGdhbnR5cWFvZ2ZmYnFqd3BtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwMTE0OTMsImV4cCI6MjA4NTU4NzQ5M30.REKEYNNeql8X031u7hQIcGBhRBTZtanrVRfXoL0D1SE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
