import "./style.scss";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "../../components/lib/socket";

export default function Home() {
    const [logs, setLogs] = useState([]);
    const [models, setModels] = useState([]);
    const [isPaused, setIsPaused] = useState(false);
    const [activeChats, setActiveChats] = useState([]);
    const [stats, setStats] = useState({
        totalModels: 0,
        activeModels: 0,
        activeChats: 0,
        upTime: "0h 0m 0s"
    });

    const navigate = useNavigate();

    useEffect(() => {
        socket.on("stats:update", (data) => {
            setModels(data.models);
            setActiveChats(data.activeChats);
            setStats((prev) => ({
                ...prev,
                totalModels: data.models?.length,
                activeModels: data.activeModels?.length,
                activeChats: data.activeChats?.length,
                upTime: data.upTime
            }));
        });

        return () => {
            socket.off("stats:update");
        };
    }, []);

    useEffect(() => {
        const handleLog = (log) => {
            setLogs((prev) => {
                if (isPaused) return prev;

                const updated = [...prev, log];

                if (updated.length > 200) {
                    updated.shift();
                }

                return updated;
            });
        };

        socket.on("log:event", handleLog);

        return () => {
            socket.off("log:event", handleLog);
        };
    }, [isPaused]);

    const clearLogs = () => setLogs([]);
    const togglePause = () => setIsPaused((p) => !p);

    return (
        <div className="home">

            {/* LEFT COLUMN */}
            <div className="home__left">

                <div className="home__stats">
                    <div className="home__stats__card">
                        <h4>Total models</h4>
                        <p>{stats.totalModels}</p>
                    </div>

                    <div className="home__stats__card">
                        <h4>Active Models</h4>
                        <p>{stats.activeModels}</p>
                    </div>

                    <div className="home__stats__card">
                        <h4>Active Chats</h4>
                        <p>{stats.activeChats}</p>
                    </div>

                    <div className="home__stats__card">
                        <h4>Server Uptime</h4>
                        <p>{stats.upTime}</p>
                    </div>
                </div>

                <div className="home__logs">
                    <div className="home__logs__header">
                        <h3>Live logs</h3>

                        <div className="home__logs__controls">
                            <button onClick={clearLogs}>Clear</button>
                            <button onClick={togglePause}>
                                {isPaused ? "Resume" : "Pause"}
                            </button>
                        </div>
                    </div>

                    <div className="home__logs__box">
                        {logs.map((log, index) => (
                            <div
                                key={index}
                                className={`home__logs__box__log home__logs__box__log--${log.level}`}
                            >
                                <span>[{log.scope}]</span> {log.displayMessage}
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* RIGHT COLUMN */}
            <div className="home__right">

                <div className="home__models">
                    <h3 className="home__models__title">Models</h3>

                    <ul>
                        {models.map((model, index) => (
                            <li key={index} className="home__models__model">
                                <span>{model.name}</span>

                                <button
                                    className="home__models__model__chat-btn"
                                    onClick={() =>
                                        navigate(`/chat?model=${model.name}`)
                                    }
                                >
                                    Chat
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                
                <div className="home__models">
                    <h3 className="home__models__title">Active chats</h3>
                    <ul>
                        {activeChats.map((activeChat, index) => (
                            <li key={index} className="home__models__model">
                                <span>{activeChat.model}</span>
                                <span>Duration: {activeChat.duration}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

        </div>
    );
}