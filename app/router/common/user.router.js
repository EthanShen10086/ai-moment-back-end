const Router = require('@koa/router');
const UserController = require('../../controller/common/user.controller');
const {
	cryptoPassword,
	verifyAuth,
} = require('../../middleware/auth.middleware');
const {
	verifyId,
	verifyQueryId,
	verifyList,
	verifyPageList,
	verifyUser,
} = require('../../middleware/user.middleware');
// 根据url自动获取model 比如 /v1/user
const userRouter = new Router({
	prefix: '/v1/:resource',
});

userRouter.post('/add', verifyUser, cryptoPassword, async (ctx) => {
	const controller = new UserController(ctx);
	await controller.add();
});
userRouter.post('/list', verifyAuth, verifyPageList, async (ctx) => {
	const controller = new UserController(ctx);
	await controller.list();
});
userRouter.get('/findById', verifyAuth, verifyQueryId, async (ctx) => {
	const controller = new UserController(ctx);
	await controller.findById();
});
userRouter.post(
	'/update',
	verifyAuth,
	verifyUser,
	cryptoPassword,
	async (ctx) => {
		const controller = new UserController(ctx);
		await controller.update();
	},
);
userRouter.post('/delete', verifyAuth, verifyId, async (ctx) => {
	const controller = new UserController(ctx);
	await controller.delete();
});
userRouter.post('/batchDelete', verifyAuth, verifyList, async (ctx) => {
	const controller = new UserController(ctx);
	await controller.batchDelete();
});
module.exports = userRouter;
