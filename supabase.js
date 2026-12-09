
/* =========================================
   TEMÍRE HOUSE
   SUPABASE CONNECTION
========================================= */

import { createClient } from
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";


/* SUPABASE PROJECT DETAILS */

const SUPABASE_URL = "https://fcfhigdazaoyopnaoytj.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_za71lpC5IaSSvWu1T1mYZg_shJq6hxW";


/* INITIALISE SUPABASE */

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);


/* MAKE SUPABASE AVAILABLE TO OTHER SCRIPTS */

window.supabaseClient = supabase;


console.log("TEMÍRE HOUSE Supabase connection initialised.");
