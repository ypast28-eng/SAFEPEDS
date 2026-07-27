/** Preferred email template bodies for cross-device Supabase auth.
 *
 * Paste these into Supabase Dashboard → Authentication → Email Templates.
 * They use token_hash so /auth/callback can call verifyOtp without a PKCE
 * code verifier (works when the link is opened in another browser/app).
 */

export const CONFIRM_SIGNUP_EMAIL_TEMPLATE = `<h2>Confirm your signup</h2>
<p>Follow this link to confirm your email and finish creating your account:</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email">Confirm your email</a></p>
<p>If you did not create an account, you can ignore this email.</p>`;

export const MAGIC_LINK_EMAIL_TEMPLATE = `<h2>Sign in to your account</h2>
<p>Use this link to sign in:</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email">Sign in</a></p>
<p>If you did not request this email, you can ignore it.</p>`;

export const RESET_PASSWORD_EMAIL_TEMPLATE = `<h2>Reset your password</h2>
<p>Follow this link to choose a new password:</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password">Reset password</a></p>
<p>If you did not request a password reset, you can ignore this email.</p>`;
