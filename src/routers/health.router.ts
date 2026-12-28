import express from "express";
import HealthController from "../controllers/health.controller.ts";
import requireDatabase from "../middlewares/requireDatabase.middleware.ts";

const healthRouter = express.Router();

const healthController = new HealthController();

healthRouter.get("/", healthController.getApiHealth);
healthRouter.get("/db", requireDatabase, healthController.getDbHealth);

export default healthRouter;
