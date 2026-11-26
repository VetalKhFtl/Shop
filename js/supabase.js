const SUPABASE_URL = 'https://jpnfsyuclofoptmayacv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwbmZzeXVjbG9mb3B0bWF5YWN2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3MDU5MDcsImV4cCI6MjExMTI4MTkwN30.W6ljDDcKWkyMgwQTbUD8pZ-CEKW4MnQWTtk-ksWPpdg';

const AUTH_COOKIE = 'Shop-auth';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function setCookie(name, value, ms = ONE_DAY_MS) {
  const expires = new Date(Date.now() + ms).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

function deleteCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
}

const cookieStorage = {
  getItem: (key) => getCookie(key),
  setItem: (key, value) => setCookie(key, value, ONE_DAY_MS),
  removeItem: (key) => deleteCookie(key)
};

const shopSupabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storageKey: AUTH_COOKIE,
    storage: cookieStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

// Sliding expiration: extend auth cookie on every visit
const existingAuth = getCookie(AUTH_COOKIE);
if (existingAuth) {
  setCookie(AUTH_COOKIE, existingAuth, ONE_DAY_MS);
}

async function getCurrentUser() {
  const { data: { user } } = await shopSupabaseClient.auth.getUser();
  return user;
}

async function getSession() {
  const { data: { session } } = await shopSupabaseClient.auth.getSession();
  // touch cookie to slide expiration
  const v = getCookie(AUTH_COOKIE);
  if (v) setCookie(AUTH_COOKIE, v, ONE_DAY_MS);
  return session;
}

async function getProfile(userId) {
  const { data, error } = await shopSupabaseClient
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function updateProfile(userId, fields) {
  const { data, error } = await shopSupabaseClient
    .from('profiles')
    .update(fields)
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

function isProfileComplete(profile) {
  return !!profile && (profile.name || '').trim().length > 0;
}

window.ShopSupabase = {
  supabase: shopSupabaseClient,
  getCurrentUser,
  getSession,
  getProfile,
  updateProfile,
  isProfileComplete
};