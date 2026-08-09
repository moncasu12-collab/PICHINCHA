import { Router } from "express";
import healthRouter from "./health";
import applicationsRouter from "./applications";
import adminRouter from "./admin";

const router = Router();

router.use(healthRouter);
router.use(applicationsRouter);
router.use(adminRouter);

export default router;
