import { config } from "../config/index.js";
import { logger } from "../config/logger.js";
import { statsService } from "../services/statsService.js";

export const startStatsPolling = (io) => {
    let lastModels = [];
    let lastActiveModels = [];

    const getNames = (models) => models.map(m => m.name).sort();

    const haveModelsChanged = (oldModels, newModels) => {
        if (oldModels.length !== newModels.length) 
            return true;

        const oldNames = oldModels.map(m => m.name).sort();
        const newNames = newModels.map(m => m.name).sort();

        return oldNames.some((name, i) => name !== newNames[i]);
    };

    const pullStats = async () => {
        try {
            const [tagsData, psData] = await Promise.all([
                fetch(`${config.ollamaUrl}/api/tags`).then(r => r.json()),
                fetch(`${config.ollamaUrl}/api/ps`).then(r => r.json())
            ]);

            const models = tagsData.models || [];
            
            if (haveModelsChanged(lastModels, models)) {
                lastModels = models;
                statsService.setModels(models);
                logger.info("stats", "Models changed", {models: getNames(models)});
            }

            const activeModels = psData.models || [];

            if (haveModelsChanged(lastActiveModels, activeModels)) {
                lastActiveModels = activeModels;
                statsService.setActiveModels(activeModels);

                logger.info("stats", "Active models changed: ", {models: getNames(activeModels)});
            }

            io.emit("stats:update", statsService.getStats());
        } catch (error) {
            logger.error("stats", "Polling error: " + error);
        }
    };

    setInterval(pullStats, 1000);
};

export const registerStatsSocket = (io) => {
    io.on("connection", (socket) => {
        socket.emit("stats:init", statsService.getStats());
    })
}