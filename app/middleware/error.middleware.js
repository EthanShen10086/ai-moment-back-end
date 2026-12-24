'use strict';

const ErrorCodeMap = require('../common/constant/errorCode');
const { AppError, BusinessError } = require('../common/exception/AppError');
const Logger = require('../utils/Logger');

function toClientError(err) {
	if (err instanceof BusinessError || err instanceof AppError) {
		return {
			status: err.status || 400,
			code: String(err.code || ErrorCodeMap.ERROR_Default_ERROR[0]),
			msg: err.message || ErrorCodeMap.ERROR_Default_ERROR[1],
		};
	}

	const status = Number(err.status || err.statusCode) || 500;
	if (status >= 400 && status < 500) {
		return {
			status,
			code: ErrorCodeMap.ERROR_PARAMS_ILLEGAL[0],
			msg: ErrorCodeMap.ERROR_PARAMS_ILLEGAL[1],
		};
	}

	return {
		status: 500,
		code: ErrorCodeMap.ERROR_Default_ERROR[0],
		msg: ErrorCodeMap.ERROR_Default_ERROR[1],
	};
}

const errorHandler = async (ctx, next) => {
	try {
		await next();
	} catch (err) {
		const clientError = toClientError(err);
		Logger.error(err, [clientError.code, clientError.msg]);
		ctx.status = clientError.status;
		ctx.body = {
			type: -2,
			code: clientError.code,
			msg: clientError.msg,
			data: {},
		};
	}
};

module.exports = {
	errorHandler,
	toClientError,
};
