import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import "./Editor.css";

export default function Editor({ socket, room }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [showQR, setShowQR] = useState(false);

  const roomLink = `${window.location.origin}/room/${room}`;

  useEffect(() => {
    const handleReceiveText = (data) => {
      setText(data);

      if (document.hasFocus() && navigator.clipboard) {
        navigator.clipboard.writeText(data).catch(() => {});
      }
    };

    const handleReceiveImage = (img) => {
      setImage(img);
    };

    socket.on("receive-text", handleReceiveText);
    socket.on("receive-image", handleReceiveImage);

    return () => {
      socket.off("receive-text", handleReceiveText);
      socket.off("receive-image", handleReceiveImage);
    };
  }, [socket]);

  // 🔥 TEXT
  const handleChange = (e) => {
    const value = e.target.value;
    setText(value);

    socket.emit("send-text", {
      roomId: room,
      text: value,
    });
  };

  // 🔥 IMAGE UPLOAD
  const handleImageUpload = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  // 🔥 1MB limit check
  const maxSize = 1024 * 1024; // 1MB

  if (file.size > maxSize) {
    alert("❌ Image must be less than 1MB");

    // 👉 input reset (important)
    e.target.value = null;

    return;
  }

  const reader = new FileReader();

  reader.onloadend = () => {
    const base64 = reader.result;
    setImage(base64);

    socket.emit("send-image", {
      roomId: room,
      image: base64,
    });
  };

  reader.readAsDataURL(file);
};
  return (
    <div className="editor-container">
      <h2 className="room-title">Room: {room}</h2>

      {/* 🔥 Actions */}
      <div className="actions">
        <button
          className="qr-btn"
          onClick={() => setShowQR(!showQR)}
        >
          {showQR ? "Hide QR" : "Generate QR"}
        </button>

        <button
          className="copy-btn"
          onClick={() => navigator.clipboard.writeText(roomLink)}
        >
          Copy Link
        </button>

        {/* 🔥 Image Upload Button (clean) */}
        <label className="upload-btn">
          📷 Upload
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            hidden
          />
        </label>
      </div>

      {/* 🔥 QR Section */}
      {showQR && (
        <div className="qr-box">
          <QRCodeCanvas value={roomLink} size={140} />
          <p className="room-link">{roomLink}</p>
        </div>
      )}

      {/* 🔥 Editor */}
      <textarea
        className="editor-textarea"
        value={text}
        onChange={handleChange}
        placeholder="Start typing or paste your code..."
      />

      {/* 🔥 Image Preview */}
      {image && (
        <div className="image-preview">
          <img src={image} alt="shared" />
        </div>
      )}
    </div>
  );
}