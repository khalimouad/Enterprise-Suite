import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import contactsRouter from "./contacts";
import settingsRouter from "./settings";
import productsRouter from "./products";
import salesRouter from "./sales";
import purchasesRouter from "./purchases";
import employeesRouter from "./employees";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(contactsRouter);
router.use(settingsRouter);
router.use(productsRouter);
router.use(salesRouter);
router.use(purchasesRouter);
router.use(employeesRouter);

export default router;
