import dotenv from "dotenv";

dotenv.config();

export const config = {
    port: process.env.PORT,
    ollamaPort: process.env.OLLAMA_PORT,
    ollamaUrl: `http://localhost:${process.env.OLLAMA_PORT}`
};
