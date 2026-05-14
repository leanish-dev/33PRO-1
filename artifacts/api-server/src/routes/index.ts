import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import categoriesRouter from "./categories";
import productsRouter from "./products";
import ordersRouter from "./orders";
import customersRouter from "./customers";
import dashboardRouter from "./dashboard";
import contactRouter from "./contact";
import couponsRouter from "./coupons";
import settingsRouter from "./settings";
import reportsRouter from "./reports";
import checkoutRouter from "./checkout";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(categoriesRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(customersRouter);
router.use(dashboardRouter);
router.use(contactRouter);
router.use(couponsRouter);
router.use(settingsRouter);
router.use(reportsRouter);
router.use(checkoutRouter);

export default router;
