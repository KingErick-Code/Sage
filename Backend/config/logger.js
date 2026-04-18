let ioInstance = null;

export const initLogger = (io) => {
    ioInstance = io;
};

const normalizeLog = (message, meta = {}) => {
  let base;

  // normalize message
  if (typeof message === "string") {
    base = message;
  } else if (Array.isArray(message)) {
    base = message.join(", ");
  } else if (typeof message === "object" && message !== null) {
    base = message.message || JSON.stringify(message);
  } else {
    base = String(message);
  }

  // build display meta
  let display = base;

  if (meta && Object.keys(meta).length > 0) {
    const metaString = Object.entries(meta)
      .map(([key, value]) => {
        if (Array.isArray(value)) {
          return `${key}=[${value.join(", ")}]`;
        }

        if (typeof value === "object" && value !== null) {
          return `${key}=${JSON.stringify(value)}`;
        }

        return `${key}=${value}`;
      })
      .join(" | ");

    display = `${base} (${metaString})`;
  }

  return {
    base,
    display,
  };
};

const emit = (level, scope, message, meta = {}) => {
  if (!ioInstance) {
    console.warn("Logger not initialized yet");
    return;
  }

  const { base, display } = normalizeLog(message, meta);

  ioInstance.emit("log:event", {
    level,
    scope,

    message: base,          // normalized raw message
    displayMessage: display, // UI-ready string

    meta,
    timestamp: Date.now(),
  });
};

export const logger = {
    info(scope, message, meta = {}) {
        emit("info", scope, message, meta);
        console.log(`[INFO][${scope}]`, message);
    },

    error(scope, message, meta = {}) {
        emit("error", scope, message, meta);
        console.error(`[ERROR][${scope}]`, message);
    },

    warn(scope, message, meta = {}) {
        emit("warn", scope, message, meta);
        console.warn(`[WARN][${scope}]`, message);
    },
};