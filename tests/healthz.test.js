require('./helpers');

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../index');
const pool = require('../app/plugin/db');
const sequelize = require('../app/plugin/dbSequelize');

describe('GET /healthz', () => {
	let server;
	let port;

	before(async () => {
		const app = createApp();
		server = await new Promise((resolve) => {
			const instance = app.listen(0, () => resolve(instance));
		});
		port = server.address().port;
	});

	after(async () => {
		if (server) {
			await new Promise((resolve) => server.close(resolve));
		}
		if (pool && typeof pool.close === 'function') {
			await pool.close();
		}
		if (sequelize && typeof sequelize.close === 'function') {
			await sequelize.close();
		}
	});

	it('returns ok without requiring a database connection', async () => {
		const response = await fetch(`http://127.0.0.1:${port}/healthz`);
		const body = await response.json();
		assert.equal(response.status, 200);
		assert.deepEqual(body, { status: 'ok' });
		assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
	});

	it('rejects unauthenticated access to the user list', async () => {
		const response = await fetch(
			`http://127.0.0.1:${port}/yyh-app/api/common/v1/user/list`,
			{
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ pageNo: 1, pageSize: 10 }),
			},
		);
		assert.equal(response.status, 401);
	});
});
