/* ShuvroLabs client portal settings.
 * Fill in the two Supabase values from: Supabase dashboard > Project Settings > API.
 * The "anon public" key is meant to be public: the database rules in supabase/client_portal.sql
 * decide what each signed-in client can see. Never put the "service_role" key here.
 */
window.PORTAL_CONFIG = {
  supabaseUrl: '',      // e.g. 'https://abcdefghijklmnop.supabase.co'
  supabaseAnonKey: '',  // the long "anon public" key

  // Show "Continue with Google" on the sign-in page. Turn on only after enabling the
  // Google provider in Supabase (Authentication > Sign In / Providers > Google).
  googleSignIn: false,

  // Where "Message the team", "Request a change" and "Pay now" (without a payment link) go.
  whatsappNumber: '8801884810350',
  supportEmail: 'muhammadhossain.27.2001@gmail.com'
};
