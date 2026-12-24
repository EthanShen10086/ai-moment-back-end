'use strict';
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const Logger = require('../app/utils/Logger');
const ErrorCodeMap = require('../app/common/constant/errorCode');

function loadEnvFiles() {
	dotenv.config({ path: '.env' });
	const nodeEnv = process.env.NODE_ENV;
	if (nodeEnv) {
		dotenv.config({ path: `.env.${nodeEnv}` });
	}
}

loadEnvFiles();

function normalizePem(value) {
	if (!value) {
		return '';
	}
	return value.replace(/\\n/g, '\n');
}

function readKeyFromEnvOrFile(envName, fileName) {
	const fromEnv = normalizePem(process.env[envName]);
	if (fromEnv) {
		return fromEnv;
	}
	const filePath = path.resolve(__dirname, './keys', fileName);
	if (fs.existsSync(filePath)) {
		return fs.readFileSync(filePath);
	}
	return '';
}

function resolveCookieKeys(app) {
	const fromEnv = (process.env.APP_KEYS || '')
		.split(',')
		.map((item) => item.trim())
		.filter(Boolean);
	if (fromEnv.length > 0) {
		return fromEnv;
	}
	if (process.env.NODE_ENV === 'production') {
		throw new Error('APP_KEYS must be set in production');
	}
	const fallbackName = app && app.name ? app.name : 'koa-cli';
	return [`${fallbackName}_dev_only_key`];
}

module.exports = (app) => {
	const {
		APP_HOST = 'http://localhost',
		APP_PORT = 3000,
		MYSQL_HOST = 'localhost',
		MYSQL_PORT = 3306,
		MYSQL_DATABASE,
		MYSQL_USER,
		MYSQL_PASSWORD,
		CORS_ORIGIN,
	} = process.env;

	const config = {};

	config.componentID = 'yyh';
	config.contextPath = '/yyh-app';
	config.static = {
		adminStaticPath: path.resolve(__dirname, '../static/admin'),
		appStaticPath: path.resolve(__dirname, '../static/app'),
		webStaticPath: path.resolve(__dirname, '../static/web'),
		businessUploadFile: path.resolve(
			__dirname,
			'../app/common/business/upload/file',
		),
		businessUploadImg: path.resolve(
			__dirname,
			'../app/common/business/upload/img',
		),
		staticContext: '/yyh-app/index',
		isStaticBoost: false,
		outputFile: path.resolve(__dirname, '../public'),
	};
	config.staticOptions = {
		cacheTime: 7 * 24 * 60 * 60 * 1000,
	};
	if (app) {
		config.keys = resolveCookieKeys(app);
		app.keys = config.keys;
	}
	config.app = {
		host: APP_HOST,
		port: Number(APP_PORT) || 3000,
		adminAPI: `${config.contextPath}/api/admin`,
		webAPI: `${config.contextPath}/api/web`,
		appAPI: `${config.contextPath}/api/app`,
		commonAPI: `${config.contextPath}/api/common`,
		corsOrigin: CORS_ORIGIN || '',
	};

	config.mysql = {
		host: MYSQL_HOST,
		port: Number(MYSQL_PORT) || 3306,
		database: MYSQL_DATABASE,
		user: MYSQL_USER,
		password: MYSQL_PASSWORD,
	};

	try {
		const PRIVATE_KEY = readKeyFromEnvOrFile('JWT_PRIVATE_KEY', 'private.key');
		const PUBLIC_KEY = readKeyFromEnvOrFile('JWT_PUBLIC_KEY', 'public.key');
		if (!PRIVATE_KEY || !PUBLIC_KEY) {
			throw new Error('JWT key pair is not configured');
		}
		config.jwt = {
			PRIVATE_KEY,
			PUBLIC_KEY,
			cacheTime: 7 * 24 * 60 * 60,
		};
	} catch (err) {
		Logger.error(err, ErrorCodeMap.ERROR_JWT_INIT);
		config.jwt = {
			PRIVATE_KEY: '',
			PUBLIC_KEY: '',
			cacheTime: 7 * 24 * 60 * 60,
		};
	}

	return config;
};
