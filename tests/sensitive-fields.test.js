const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const CommonUtils = require('../app/utils');

describe('filterSensitiveFields', () => {
	it('removes password from returned user objects', () => {
		const filtered = CommonUtils.filterSensitiveFields({
			id: '1',
			userName: 'alice',
			password: 'hashed',
		});
		assert.deepEqual(filtered, {
			id: '1',
			userName: 'alice',
		});
	});
});
