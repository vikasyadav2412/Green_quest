const bucket = new Map();

export function simpleRateLimit({ windowMs = 60_000, max = 30 } = {}) {
  return (req, res, next) => {
    const key = req.user?.id ? `u:${req.user.id}` : `ip:${req.ip}`;
    const now = Date.now();
    const current = bucket.get(key);

    if (!current || now > current.resetAt) {
      bucket.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (current.count >= max) {
      const retryAfter = Math.ceil((current.resetAt - now) / 1000);
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again shortly.',
        retryAfter,
      });
    }

    current.count += 1;
    bucket.set(key, current);
    return next();
  };
}
