import express from "express";
import { generate, chat } from "../services/ollamaService.js";
import { asyncHandler } from "../middleware/asyncHandler.js"

const router = express.Router();

router.post("/generate", asyncHandler(async (req, res) => {
    const data = await generate(req.body);

    res.json(data);
}));

router.post("/chat", asyncHandler(async (req, res) => {
    const data = await chat(req.body);

    res.json(data);
}));

export default router;
