import { logger } from "../config/logger.js";

export const errorHandler = (err, req, res, next) => {
    logger.error("error", errorHandler.err.message);
    console.error("Error", errorHandler.err.message);

    res.status(500).json({error: err.message});
}