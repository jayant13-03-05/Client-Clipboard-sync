import { useState, useEffect } from "react";
import io from "socket.io-client";
import { v4 as uuidv4 } from "uuid";
import JoinRoom from "./components/JoinRoom";
import Editor from "./components/Editor";
import "./App.css";

const socket = io("https://clipboard-sync-1.onrender.com");

function App() {
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    const path = window.location.pathname;

    if (path.startsWith("/room/")) {
      const roomId = path.split("/room/")[1];

      if (roomId) {
        socket.emit("join-room", roomId);
        setRoom(roomId);
        setJoined(true);
      }
    }
  }, []);

  const handleJoin = (roomId) => {
    if (!roomId) return;

    socket.emit("join-room", roomId);
    setRoom(roomId);
    setJoined(true);
  };

  const createNewRoom = () => {
    const newRoomId = uuidv4().slice(0, 6);
    window.open(`/room/${newRoomId}`, "_blank");
  };

  return (
    <div className="app-container">
      <div className="card">
        <div className="header">
          <div>
            <h1 className="logo">⚡ ClipSync</h1>
            <p className="tagline">
              Instant clipboard sync across devices
            </p>
          </div>

          <button className="new-room-btn" onClick={createNewRoom}>
            + New Room
          </button>
        </div>

        {!joined ? (
          <JoinRoom onJoin={handleJoin} />
        ) : (
          <Editor socket={socket} room={room} />
        )}
      </div>
    </div>
  );
}

export default App;