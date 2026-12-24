process.env.NODE_ENV = 'test';
process.env.SKIP_DB_CONNECT = 'true';
process.env.MYSQL_DATABASE = process.env.MYSQL_DATABASE || 'koa_cli_test';
process.env.MYSQL_USER = process.env.MYSQL_USER || 'test_user';
process.env.MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || 'test_password';
process.env.APP_KEYS = process.env.APP_KEYS || 'test_app_key';
