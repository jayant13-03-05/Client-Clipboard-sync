import { useState } from "react";
import "./JoinRoom.css";

export default function JoinRoom({ onJoin }) {
  const [room, setRoom] = useState("");

  return (
    <div>
      <h2 className="join-title">Enter Room ID</h2>

      <input
        className="join-input"
        placeholder="Enter room ID..."
        onChange={(e) => setRoom(e.target.value)}
      />

      <button className="join-btn" onClick={() => onJoin(room)}>
        Join Room
      </button>
    </div>
  );
}