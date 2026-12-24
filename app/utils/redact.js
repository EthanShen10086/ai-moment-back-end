'use strict';

const SENSITIVE_KEY_PATTERN =
	/(pass(word)?|secret|token|authorization|cookie|jwt|private[_-]?key|api[_-]?key|access[_-]?key|mysql_password)/i;

const REDACTED = '[REDACTED]';

function redactValue(value, seen = new WeakSet()) {
	if (value === null || value === undefined) {
		return value;
	}
	if (typeof value === 'string') {
		return value;
	}
	if (typeof value !== 'object') {
		return value;
	}
	if (seen.has(value)) {
		return '[Circular]';
	}
	seen.add(value);

	if (value instanceof Error) {
		return {
			name: value.name,
			message: redactString(value.message),
			code: value.code,
		};
	}

	if (Array.isArray(value)) {
		return value.map((item) => redactValue(item, seen));
	}

	const output = {};
	for (const [key, nested] of Object.entries(value)) {
		if (SENSITIVE_KEY_PATTERN.test(key)) {
			output[key] = REDACTED;
		} else {
			output[key] = redactValue(nested, seen);
		}
	}
	return output;
}

function redactString(value) {
	if (typeof value !== 'string') {
		return value;
	}
	return value
		.replace(
			/(password|passwd|pwd|secret|token|authorization)\s*[:=]\s*([^\s,;]+)/gi,
			'$1=[REDACTED]',
		)
		.replace(/(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi, '$1[REDACTED]');
}

function redact(value) {
	if (typeof value === 'string') {
		return redactString(value);
	}
	return redactValue(value);
}

module.exports = {
	redact,
	redactString,
	SENSITIVE_KEY_PATTERN,
	REDACTED,
};
