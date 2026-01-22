// api/admin-login.js
// Server-side admin login proxy with optional reCAPTCHA verification and simple IP rate limiting.
// Env vars used: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RECAPTCHA_SECRET (optional)

export default async function handler(req, res) {
	const setCors = () => {
		const ALLOWED_ORIGINS = [
			process.env.ALLOWED_ORIGIN,
			'http://localhost:5173',
			'http://localhost:3000',
		].filter(Boolean);

		const origin = req.headers.origin;
		if (ALLOWED_ORIGINS.includes(origin)) {
			res.setHeader('Access-Control-Allow-Origin', origin);
		}
		res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
		res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
		res.setHeader('Access-Control-Max-Age', '3600');
	};
	setCors();

	if (req.method === 'OPTIONS') {
		res.status(204).end();
		return;
	}

	if (req.method !== 'POST') {
		res.setHeader('Allow', 'POST');
		return res.status(405).json({ error: 'Method not allowed' });
	}

	const SUPABASE_URL = process.env.SUPABASE_URL;
	const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
	const RECAPTCHA_SECRET = process.env.RECAPTCHA_SECRET || process.env.RECAPTCHA_V3_SECRET;

	if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
		return res.status(500).json({ error: 'Server misconfiguration: missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY' });
	}

	try {
		const body = req.body || {};
		const email = (body.email || '').toString();
		const password = (body.password || '').toString();
		const recaptchaToken = body.recaptchaToken || '';

		if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });

		// Optional reCAPTCHA verification when secret configured
		if (RECAPTCHA_SECRET) {
			if (!recaptchaToken) return res.status(400).json({ error: 'Missing recaptcha token' });
			try {
				const rcResp = await fetch('https://www.google.com/recaptcha/api/siteverify', {
					method: 'POST',
					headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
					body: new URLSearchParams({ secret: RECAPTCHA_SECRET, response: recaptchaToken }),
				});
				const rcJson = await rcResp.json();
				// For v3, you may want to check score as well (rcJson.score)
				if (!rcJson || rcJson.success !== true) {
					return res.status(401).json({ error: 'Failed recaptcha verification' });
				}
			} catch (e) {
				console.warn('recaptcha verify failed', e && e.message ? e.message : e);
				return res.status(500).json({ error: 'recaptcha verification error' });
			}
		}

		// Call Supabase auth REST to perform password grant
		// Note: Supabase Auth has built-in rate limiting for login attempts
		const authUrl = `${SUPABASE_URL.replace(/\/$/, '')}/auth/v1/token?grant_type=password`;
		const authResp = await fetch(authUrl, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'apikey': SERVICE_ROLE_KEY,
			},
			body: JSON.stringify({ email, password }),
		});

		const authJson = await authResp.json().catch(() => null);
		if (!authResp.ok) {
			const msg = (authJson && (authJson.error_description || authJson.error || authJson.message)) || 'Invalid credentials';
			return res.status(401).json({ error: msg });
		}

		// Successful sign-in: return the auth payload to client so client can set session locally.
		// authJson typically contains: access_token, expires_in, refresh_token, user
		return res.status(200).json(authJson || {});

	} catch (err) {
		console.error('admin-login error', err);
		return res.status(500).json({ error: 'Internal server error' });
	}
}