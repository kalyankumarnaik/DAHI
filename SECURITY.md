# Security Policy

## Scope & Demo Mode Notice
The current release (`1.x`) of **Kumbha Dahi** is a static frontend showcase using browser `localStorage` for demonstration persistence and simulated OTP / operator authentication.

- **Demo credentials** included in `auth.js` (`9845012345` / `curd1234` for customers, `admin@kumbhadahi.in` / `matka@2026` and `dispatch@kumbhadahi.in` / `dawn@2026` for demo operators) are strictly for local/staging evaluation.
- **Before Production Deployment:**
  1. Replace `localStorage` authentication in `auth.js` with server-verified sessions (e.g., HTTP-only JWT/cookies, OAuth, or Supabase/Auth0).
  2. Never store real passwords or PII in client-side `localStorage`.
  3. Keep `.env` untracked (never commit live API keys or payment secrets).

## Reporting a Vulnerability
If you discover a security issue (such as XSS, unsafe DOM rendering, or sensitive data exposure), please open a private security advisory or contact the repository maintainer before public disclosure.
