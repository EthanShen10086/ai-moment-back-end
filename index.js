const Koa = require('koa');
const Router = require('@koa/router');
const cors = require('@koa/cors');
const mount = require('koa-mount');
const initConfig = require('./config/config.default');
const { bodyParser } = require('@koa/bodyparser');
const initApiRouter = require('./app/router/index');
const Logger = require('./app/utils/Logger');
const { errorHandler } = require('./app/middleware/error.middleware');
const { securityHeaders } = require('./app/middleware/security.middleware');
const pool = require('./app/plugin/db');
const sequelize = require('./app/plugin/dbSequelize');

const koaStatic = require('koa-static');
const path = require('path');
const fs = require('fs');

function resolveCorsOrigin(defaultConfig) {
	const configured = defaultConfig.app.corsOrigin;
	if (configured) {
		return configured;
	}
	if (process.env.NODE_ENV === 'production') {
		return false;
	}
	return '*';
}

function createApp() {
	const app = new Koa();
	const defaultConfig = initConfig(app);
	const staticRouter = new Router();

	app.use(errorHandler);
	app.use(securityHeaders);
	app.use(
		cors({
			origin: resolveCorsOrigin(defaultConfig),
		}),
	);

	app.use(async (ctx, next) => {
		if (ctx.path === '/healthz') {
			ctx.status = 200;
			ctx.body = {
				status: 'ok',
			};
			return;
		}
		await next();
	});

	app.use(
		mount('/yyh-app/index', koaStatic(path.join(__dirname, 'static/admin'))),
	);

	staticRouter.get('/yyh-app/index/{*path}', async (ctx) => {
		const indexPath = path.join(__dirname, '/static/admin/index.html');
		try {
			const content = fs.readFileSync(indexPath, 'utf-8');
			ctx.type = 'text/html';
			ctx.body = content;
		} catch (err) {
			Logger.error(err);
			ctx.status = 500;
			ctx.body = 'Index file not found!';
		}
	});
	app.use(staticRouter.routes()).use(staticRouter.allowedMethods());

	app.use(
		bodyParser({
			jsonLimit: '1mb',
			formLimit: '1mb',
			textLimit: '1mb',
			enableTypes: ['json', 'form'],
		}),
	);
	initApiRouter(app);

	app.on('error', (err) => {
		Logger.error(err);
	});

	app.context.defaultConfig = defaultConfig;
	return app;
}

async function closeDatabase() {
	try {
		if (pool && typeof pool.close === 'function') {
			await pool.close();
		}
	} catch (err) {
		Logger.error(err);
	}
	try {
		if (sequelize && typeof sequelize.close === 'function') {
			await sequelize.close();
		}
	} catch (err) {
		Logger.error(err);
	}
}

function start() {
	const app = createApp();
	const defaultConfig = app.context.defaultConfig;
	const server = app.listen(defaultConfig.app.port, () => {
		Logger.info(
			`Server is running at ${defaultConfig.app.host}:${defaultConfig.app.port}`,
		);
	});

	let shuttingDown = false;
	const shutdown = (signal) => {
		if (shuttingDown) {
			return;
		}
		shuttingDown = true;
		Logger.info(`Received ${signal}, shutting down gracefully`);
		server.close(async () => {
			await closeDatabase();
			// process.exit is required so leftover handles cannot keep the process alive
			// eslint-disable-next-line no-process-exit
			process.exit(0);
		});
		setTimeout(() => {
			Logger.error('Forced shutdown after timeout');
			// eslint-disable-next-line no-process-exit
			process.exit(1);
		}, 10000).unref();
	};

	process.on('SIGTERM', () => shutdown('SIGTERM'));
	process.on('SIGINT', () => shutdown('SIGINT'));
	return server;
}

if (require.main === module) {
	start();
}

module.exports = {
	createApp,
	start,
};
