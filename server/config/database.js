const path = require("path");
const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: path.join(__dirname, "..", "..", ".env") });

const globalCache = globalThis;

function getSupabase() {
  if (globalCache._supabase) {
    return globalCache._supabase;
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set");
  }

  globalCache._supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return globalCache._supabase;
}

/**
 * Verify the Supabase client can reach the database.
 *
 * @async
 * @function connectDB
 * @returns {Promise<import("@supabase/supabase-js").SupabaseClient>}
 */
const connectDB = async () => {
  if (globalCache._supabaseReady) {
    return getSupabase();
  }

  const supabase = getSupabase();
  const { error } = await supabase.from("users").select("id").limit(1);

  if (error) {
    console.error("Error connecting to Supabase:", error.message);
    throw error;
  }

  globalCache._supabaseReady = true;
  console.log("Connected to Supabase");
  return supabase;
};

module.exports = { connectDB, getSupabase };
