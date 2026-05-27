import { useEffect, useState, useRef } from "react";
import {
  ref,
  push,
  set,
  onValue,
  update,
  onDisconnect,
} from "firebase/database";

import { db, auth, messaging } from "../firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { getToken, onMessage } from "firebase/messaging";

export default function Chat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState({});
  const [users, setUsers] = useState({});
  const [typingUsers, setTypingUsers] = useState({});

  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const lastMessageId = useRef(null);

  const uid = auth.currentUser?.uid;

  // ================= STATUS =================
  useEffect(() => {
    const statusRef = ref(db, "status");

    const unsub = onValue(statusRef, (snap) => {
      setStatus(snap.val() || {});
    });

    return () => unsub();
  }, []);

  // ================= USERS =================
  useEffect(() => {
    const usersRef = ref(db, "users");

    const unsub = onValue(usersRef, (snap) => {
      setUsers(snap.val() || {});
    });

    return () => unsub();
  }, []);

  // ================= TYPING =================
  useEffect(() => {
    const typingRef = ref(db, "typing");

    const unsub = onValue(typingRef, (snap) => {
      setTypingUsers(snap.val() || {});
    });

    return () => unsub();
  }, []);

  useEffect(() => {
  if (!message) {
    setTyping(false);
    return;
  }

  const timeout = setTimeout(() => {
    setTyping(false);
  }, 1200);

  return () => clearTimeout(timeout);
}, [message]);


  // ================= ONLINE STATUS =================
  useEffect(() => {
    if (!uid) return;

    const statusRef = ref(db, `status/${uid}`);

    set(statusRef, {
      state: "online",
      lastChanged: Date.now(),
    });

    onDisconnect(statusRef).set({
      state: "offline",
      lastChanged: Date.now(),
    });
  }, [uid]);

  // ================= MESSAGES =================
  useEffect(() => {
    const messagesRef = ref(db, "messages");

    const unsub = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();

      if (!data) {
        setMessages([]);
        return;
      }

      const loaded = Object.entries(data).map(([id, value]) => ({
        id,
        ...value,
      }));

      setMessages(loaded);

      const latest = loaded[loaded.length - 1];

      // NOTIFICATION
      if (
        latest &&
        uid &&
        latest.senderUid !== uid &&
        latest.id !== lastMessageId.current
      ) {
        lastMessageId.current = latest.id;

        if (Notification.permission === "granted" && !document.hasFocus()) {
          new Notification(latest.sender, {
            body: latest.text,
          });
        }
      }

      // AUTO SEEN
      Object.entries(data).forEach(([id, msg]) => {
        if (msg.senderUid !== uid && !msg.seen) {
          set(ref(db, `messages/${id}/seen`), true);
        }
      });
    });

    return () => unsub();
  }, [uid]);

  // ================= AUTO SCROLL =================
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ================= NOTIF PERMISSION =================
  useEffect(() => {
    Notification.requestPermission();
  }, []);

  // ================= FCM =================
  useEffect(() => {
    const run = async () => {
      if (!uid) return;

      const token = await getToken(messaging, {
        vapidKey:
          "BDOAIaSrNpy85xr4T_Yo8XSgZWMSWsWXffaXHQ6bUo9XvqBslgQdhoapW8bhXvCeVDq_VipI39kmxqvTs0tF6Q0",
      });

      console.log("FCM TOKEN:", token);
    };

    run();
  }, [uid]);

  useEffect(() => {
    return onMessage(messaging, (payload) => {
      new Notification(payload.notification.title, {
        body: payload.notification.body,
      });
    });
  }, []);

  // ================= SEND MESSAGE =================
  const sendMessage = async () => {
    if (!message.trim()) return;

    const newMsg = push(ref(db, "messages"));

    await set(newMsg, {
      text: message,
      sender: auth.currentUser.email,
      senderUid: uid,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      seen: false,
    });

    await setTyping(false);
    setMessage("");
  };

  // ================= LOGOUT =================
  const handleLogout = async () => {
    await signOut(auth);
    window.location.href = "/";
  };

  // ================= TYPING =================
  const setTyping = async (isTyping) => {
    if (!uid) return;

    await update(ref(db, "typing/" + uid), {
      email: auth.currentUser.email,
      typing: isTyping,
    });
  };

  // ================= UI =================
  return (
    <div className="chat-container">
      <div className="chat-box">

        {/* HEADER */}
        <div className="chat-header">
          <div>
            <h1 className="title">Realtime Chat</h1>
            <p className="user-email">{auth.currentUser?.email}</p>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => navigate("/profile")}
              className="logout-btn"
              style={{ background: "#4f46e5" }}
            >
              Profile
            </button>
          </div>

          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>

        {/* MESSAGES */}
        <div className="messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`chat-row ${
                msg.senderUid === uid ? "own-row" : ""
              }`}
            >
              {/* AVATAR */}
              <div className="avatar-wrapper">
                {users[msg.senderUid]?.photoURL ? (
                  <img
                    src={users[msg.senderUid].photoURL}
                    className="profile-photo"
                    alt="profile"
                  />
                ) : (
                  <div className="avatar">
                    {msg.sender?.charAt(0).toUpperCase()}
                  </div>
                )}

                <span
                  className={`status-dot ${
                    status[msg.senderUid]?.state === "online"
                      ? "online"
                      : "offline"
                  }`}
                />
              </div>

              {/* MESSAGE */}
              <div
                className={`message ${
                  msg.senderUid === uid ? "own" : ""
                }`}
              >
                <span className="sender">{msg.sender}</span>
                <p>{msg.text}</p>

                <small className="time">{msg.time}</small>

                {msg.senderUid === uid && (
                  <div style={{ fontSize: 11, opacity: 0.7 }}>
                    {msg.seen ? "✓✓ read" : "✓ sent"}
                  </div>
                )}
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* TYPING */}
        <div style={{ fontSize: 12, color: "#94a3b8" }}>
          {Object.values(typingUsers)
            .filter((u) => u.email !== auth.currentUser?.email && u.typing)
            .map((u, i) => (
              <div key={i}>{u.email} is typing...</div>
            ))}
        </div>

        {/* INPUT */}
        <div className="chat-input">
          <input
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setTyping(true);
            }}
            onBlur={() => setTyping(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                sendMessage();
              }
            }}
            placeholder="Ketik pesan..."
          />

          <button onClick={sendMessage}>Kirim</button>
        </div>

      </div>
    </div>
  );
}
