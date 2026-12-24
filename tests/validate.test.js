const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const ValidateUtils = require('../app/utils/ValidateUtils');

describe('ValidateUtils', () => {
	it('accepts a strong password', () => {
		assert.equal(ValidateUtils.password('Secret123!'), true);
	});

	it('rejects a weak password', () => {
		assert.equal(ValidateUtils.password('password'), false);
		assert.equal(ValidateUtils.password('Short1!'), false);
	});
});
