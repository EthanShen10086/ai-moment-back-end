const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const CryptUtils = require('../app/utils/CryptUtils');

describe('CryptUtils', () => {
	it('hashes and verifies a password', () => {
		const hashed = CryptUtils.encrypt('Secret123!');
		assert.notEqual(hashed, 'Secret123!');
		assert.equal(CryptUtils.decrypt('Secret123!', hashed), true);
		assert.equal(CryptUtils.decrypt('Wrong123!', hashed), false);
	});
});
