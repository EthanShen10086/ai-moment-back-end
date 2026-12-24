'use strict';

const securityHeaders = async (ctx, next) => {
	ctx.set('X-Content-Type-Options', 'nosniff');
	ctx.set('X-Frame-Options', 'DENY');
	ctx.set('Referrer-Policy', 'no-referrer');
	ctx.set('X-DNS-Prefetch-Control', 'off');
	ctx.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	ctx.set('Cross-Origin-Resource-Policy', 'same-origin');
	if (process.env.NODE_ENV === 'production') {
		ctx.set('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
	}
	await next();
};

module.exports = {
	securityHeaders,
};
