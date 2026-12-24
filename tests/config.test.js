require('./helpers');

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const initConfig = require('../config/config.default');

describe('config', () => {
	it('reads database settings from environment variables', () => {
		const config = initConfig();
		assert.equal(config.mysql.user, process.env.MYSQL_USER);
		assert.equal(config.mysql.password, process.env.MYSQL_PASSWORD);
		assert.equal(config.mysql.database, process.env.MYSQL_DATABASE);
	});

	it('does not use a hardcoded cookie secret when APP_KEYS is set', () => {
		const app = { name: 'koa-cli' };
		const config = initConfig(app);
		assert.deepEqual(config.keys, ['test_app_key']);
		assert.equal(String(config.keys).includes('12345'), false);
	});
});
