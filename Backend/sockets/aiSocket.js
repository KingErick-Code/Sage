import { logger } from "../config/logger.js";
import { chat } from "../services/ollamaService.js";

export const registerAiSocket = (io) => {
    io.on("connection", (socket) => {
        socket.on("ai:chat", async ({ model, messages }) => {
            try {
                const stream = await chat({
                    model,
                    messages,
                    stream: true,
                });

                let buffer = "";

                for await (const chunk of stream) {
                    buffer += Buffer.from(chunk).toString("utf-8");

                    const lines = buffer.split("\n");
                    buffer = lines.pop(); // keep incomplete line

                    for (const line of lines) {
                        if (!line.trim()) 
                            continue;

                        try {
                            const parsed = JSON.parse(line);

                            const token = parsed?.message?.content;
                            if (token) 
                                socket.emit("ai:chunk", token);

                            if (parsed.done)
                                 socket.emit("ai:done");
                            
                        } catch (e) {
                            logger.error("ai", "Skipping bad line");
                        }
                    }
                }
            } catch (err) {
                logger.error("ai", err);
                socket.emit("ai:error", "Streaming failed");
            }
        });
    });
}