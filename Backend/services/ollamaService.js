import { config } from "../config/index.js";
import { statsService } from "./statsService.js";

async function trackedRequest(url, body, stream) {
    const { model } = body; 
    const id = statsService.increaseActiveChats({model: model});

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        if (!response.ok)
            throw new Error(`Request failed: ${response.statusText}`);

        if (!stream) {
            const data = await response.json();
            statsService.decreaseActiveChats(id);
            return data;
        }

        const reader = response.body.getReader();

        return new ReadableStream({
            async pull(controller) {
                try {
                    const { done, value } = await reader.read();

                    if (done) {
                        statsService.decreaseActiveChats(id);
                        controller.close();
                        return;
                    }

                    controller.enqueue(value);
                } catch (err) {
                    statsService.decreaseActiveChats(id);
                    controller.error(err);
                }
            },
            cancel() {
                statsService.decreaseActiveChats(id);
                reader.cancel();
            }
        });

    } catch (err) {
        statsService.decreaseActiveChats(id);
        throw err;
    }
}

export const generate = ({ model, prompt, stream = false, options = {} }) => {
    return trackedRequest(
        `${config.ollamaUrl}/api/generate`,
        { model, prompt, stream, options },
        stream
    );
};

export const chat = ({ model, messages, stream = false, options = {} }) => {
    return trackedRequest(
        `${config.ollamaUrl}/api/chat`,
        { model, messages, stream, options },
        stream
    );
};