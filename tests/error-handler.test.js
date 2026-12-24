const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const Koa = require('koa');
const { errorHandler } = require('../app/middleware/error.middleware');

function listen(app) {
	return new Promise((resolve) => {
		const server = app.listen(0, () => resolve(server));
	});
}

describe('errorHandler', () => {
	it('does not leak stack traces or internal error messages', async () => {
		const app = new Koa();
		app.use(errorHandler);
		app.use(async () => {
			const err = new Error('MYSQL_PASSWORD=super-secret stack leak');
			err.stack = 'Error: MYSQL_PASSWORD=super-secret\n    at secret.js:1:1';
			throw err;
		});

		const server = await listen(app);
		const { port } = server.address();
		try {
			const response = await fetch(`http://127.0.0.1:${port}/boom`);
			const body = await response.json();
			const serialized = JSON.stringify(body);

			assert.equal(response.status, 500);
			assert.equal(body.msg, '后端程序未知错误');
			assert.equal(serialized.includes('super-secret'), false);
			assert.equal(serialized.includes('secret.js'), false);
			assert.equal(Object.prototype.hasOwnProperty.call(body, 'stack'), false);
		} finally {
			await new Promise((resolve) => server.close(resolve));
		}
	});
});
