const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { redact } = require('../app/utils/redact');

describe('redact', () => {
	it('masks sensitive object fields', () => {
		const result = redact({
			userName: 'alice',
			password: 'Secret123!',
			token: 'abc.def.ghi',
			nested: {
				authorization: 'Bearer secret-token',
			},
		});

		assert.equal(result.userName, 'alice');
		assert.equal(result.password, '[REDACTED]');
		assert.equal(result.token, '[REDACTED]');
		assert.equal(result.nested.authorization, '[REDACTED]');
	});

	it('masks secrets in strings', () => {
		const result = redact('login failed password=Secret123! token=abcd');
		assert.equal(result.includes('Secret123!'), false);
		assert.equal(result.includes('abcd'), false);
		assert.match(result, /\[REDACTED\]/);
	});
});
