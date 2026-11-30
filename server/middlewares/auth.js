const { auth } = require("express-oauth2-jwt-bearer");

// Verifies the Bearer access token against Auth0 (signature, issuer, audience)
const checkJwt = auth({
    issuerBaseURL: process.env.AUTH0_ISSUER,
    audience: process.env.AUTH0_AUDIENCE,
});

const PROFILE_TTL = 10 * 60 * 1000;
const profileCache = new Map(); // sub -> { profile, expires }

// Attaches req.user = { sub, email, name }
async function attachUser(req, res, next) {
    const sub = req.auth.payload.sub;
    req.user = { sub };

    const cached = profileCache.get(sub);
    if (cached && cached.expires > Date.now()) {
        Object.assign(req.user, cached.profile);
        return next();
    }

    try {
        const url = new URL("userinfo", process.env.AUTH0_ISSUER);
        const response = await fetch(url, {
            headers: { Authorization: req.headers.authorization },
        });

        if (response.ok) {
            const { email, name } = await response.json();
            profileCache.set(sub, {
                profile: { email, name },
                expires: Date.now() + PROFILE_TTL,
            });
            Object.assign(req.user, { email, name });
        }
    } catch {
        // Profile details are optional; the verified token already proves who the user is
    }

    next();
}

const requireAuth = [checkJwt, attachUser];

module.exports = { requireAuth };