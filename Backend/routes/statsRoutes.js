import express from "express";
import { statsService } from "../services/statsService.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = express.Router();

router.get("/", (req, res) => {
    res.json(statsService.getStats());
});

router.get("/active-models", (req, res) => {
    res.json({models: statsService.getActiveModels()});
});

export default router;