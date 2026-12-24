const mysql = require('mysql2');
const initConfig = require('../../config/config.default');
const Logger = require('../utils/Logger');
const ErrorCodeMap = require('../common/constant/errorCode');
const defaultConfig = initConfig();
const connection = mysql.createPool({
	...defaultConfig.mysql,
	waitForConnections: true,
	connectionLimit: 10,
});

const skipConnect =
	process.env.NODE_ENV === 'test' || process.env.SKIP_DB_CONNECT === 'true';

if (!skipConnect) {
	connection.getConnection((error, conn) => {
		if (error) {
			Logger.error(error, ErrorCodeMap.ERROR_DATABASE_INIT);
			return;
		}
		conn.ping((err) => {
			if (err) {
				Logger.error(err, ErrorCodeMap.ERROR_DATABASE_INIT);
			} else {
				Logger.info('database connect success');
			}
			conn.release();
		});
	});
}

const pool = connection.promise();

pool.close = async () => {
	await connection.promise().end();
};

module.exports = pool;
