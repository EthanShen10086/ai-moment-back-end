const fs = require('fs');
const path = require('path');
const { redact } = require('./redact');

class Logger {
	static level = 'DEBUG';
	static logDir = path.join(__dirname, '../../logs');

	static initialize(logDir = '../../logs') {
		const logDirectory = path.join(__dirname, logDir);
		if (!fs.existsSync(logDirectory)) {
			fs.mkdirSync(logDirectory, { recursive: true });
		}
		this.logDir = logDirectory;
		if (process.env.NODE_ENV === 'production') {
			Logger.setLevel('INFO');
		}
		if (process.env.NODE_ENV === 'test') {
			Logger.setLevel('ERROR');
		}
	}

	static setLevel(newLevel) {
		this.level = newLevel;
	}

	static shouldLog(level) {
		const levelList = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];
		return levelList.indexOf(level) >= levelList.indexOf(this.level);
	}

	static serialize(level, message, businessError) {
		const payload = {
			timestamp: new Date().toISOString(),
			level: level.toUpperCase(),
		};

		if (businessError && Array.isArray(businessError)) {
			payload.code = businessError[0];
			payload.msg = businessError[1];
		}

		if (message instanceof Error) {
			payload.error = redact(message);
			payload.message = redact(message.message);
		} else if (typeof message === 'string') {
			payload.message = redact(message);
		} else {
			payload.message = redact(message);
		}

		return JSON.stringify(payload);
	}

	static log(level, message, businessError) {
		if (!this.shouldLog(level)) {
			return;
		}
		const formattedMessage = this.serialize(level, message, businessError);
		this.writeLog(formattedMessage);
		if (process.env.NODE_ENV === 'test') {
			return;
		}
		switch (level) {
			case 'DEBUG':
				console.debug(formattedMessage);
				break;
			case 'INFO':
				console.info(formattedMessage);
				break;
			case 'WARN':
				console.warn(formattedMessage);
				break;
			case 'ERROR':
			case 'FATAL':
				console.error(formattedMessage);
				break;
			default:
				console.log(formattedMessage);
		}
	}

	static error(message, businessError) {
		this.log('ERROR', message, businessError);
	}

	static debug(message) {
		this.log('DEBUG', message);
	}

	static info(message) {
		this.log('INFO', message);
	}

	static warn(message) {
		this.log('WARN', message);
	}

	static writeLog(log) {
		if (!fs.existsSync(this.logDir)) {
			fs.mkdirSync(this.logDir, { recursive: true });
		}
		const logContent =
			typeof log === 'string' ? `${log}\n` : `${JSON.stringify(redact(log))}\n`;
		fs.appendFileSync(path.join(this.logDir, 'app.log'), logContent);
	}
}

Logger.initialize();
module.exports = Logger;
