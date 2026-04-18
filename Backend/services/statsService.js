let stats = {
    models: [],
    activeModels: [],
    activeChats: new Map(),
    uptimeStart: Date.now()
};

const getUpTime = () => {
    const total = Math.floor((Date.now() - stats.uptimeStart) / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;

    return `${h}h ${m}m ${s}s`;
}

const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString();
};

const formatDuration = (startTime) => {
    const seconds = Math.floor((Date.now() - startTime) / 1000);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;

    return `${m}m ${s}s`;
};

export const statsService = {
    getStats: () => ({
        models: stats.models,
        activeModels: stats.activeModels,
        activeChats: Array.from(stats.activeChats.values()).map(chat => ({
            ...chat,
            duration: formatDuration(chat.startTimeNotReadable),
            startTime: formatTime(chat.startTimeNotReadable),
        })),
        activeChatsCount: stats.activeChats.size,
        upTime: getUpTime()
    }),

    getModels: () => stats.models,
    setModels: (models) => { stats.models = models },

    getActiveModels: () => stats.activeModels,
    setActiveModels: (activeModels) => { stats.activeModels = activeModels },

    getActiveChats: () => stats.activeChats,
    increaseActiveChats: (meta = {}) => {
        const id = crypto.randomUUID();

        stats.activeChats.set(id, { id, startTimeNotReadable: Date.now(), ...meta });

        return id;
    },
    decreaseActiveChats: (id) => { stats.activeChats.delete(id); },
};