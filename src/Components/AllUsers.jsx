import {
  getFirestore,
  getDocs,
  collection,
  doc,
  setDoc,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp
} from "firebase/firestore";
import { app } from "../Firebase";
import { useEffect, useState, useContext, useRef } from "react";
import { usercontext } from "./UserContext";

function AllUsers() {
  const db = getFirestore(app);
  const usersRef = collection(db, "users");
  const { user } = useContext(usercontext); // logged-in user

  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const dummy = useRef();

  // Fetch all users once
  useEffect(() => {
    async function getUsers() {
      try {
        const querySnapshot = await getDocs(usersRef);
        const usersList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUsers(usersList);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    }
    getUsers();
  }, []);

  // Generate unique chatId for two users
  const getChatId = (uid1, uid2) => {
    return uid1 > uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
  };

  // Click handler to select user and create chat metadata
  const handleUserClick = async (clickedUser) => {
    if (!user) {
      console.error("No logged in user");
      return;
    }
    if (clickedUser.uid === user.uid) return; // can't chat with self

    try {
      const loggedInUserDoc = doc(db, "users", user.uid);
      const clickedUserDoc = doc(db, "users", clickedUser.uid);

      // Use setDoc with merge:true to avoid "No document to update" errors
      await setDoc(
        loggedInUserDoc,
        { chat: { [clickedUser.uid]: [] } },
        { merge: true }
      );
      await setDoc(
        clickedUserDoc,
        { chat: { [user.uid]: [] } },
        { merge: true }
      );

      setSelectedUser(clickedUser);
    } catch (error) {
      console.error("Error creating chat arrays:", error);
    }
  };

  // Real-time listener for messages for the selected user
  useEffect(() => {
    if (!selectedUser || !user) return;

    const chatId = getChatId(user.uid, selectedUser.uid);
    const messagesRef = collection(db, "chats", chatId, "messages");
    const q = query(messagesRef, orderBy("createdAt"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({
        id: doc.uid,
        ...doc.data(),
      }));
      setMessages(msgs);
      dummy.current?.scrollIntoView({ behavior: "smooth" });
    });

    return () => unsubscribe();
  }, [selectedUser, user]);

  // Send a message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const chatId = getChatId(user.uid, selectedUser.uid);
    const messagesRef = collection(db, "chats", chatId, "messages");

    await addDoc(messagesRef, {
      text: newMessage,
      senderId: user.uid,
      senderName: user.username || user.displayName,
      createdAt: serverTimestamp(),
    });

    setNewMessage("");
  };

  // Chat UI
  const ChatWindow = () =>
    selectedUser && (
      <div className="mt-6 border-t pt-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold">
            Chat with {selectedUser.username || selectedUser.email}
          </h3>
          <button
            onClick={() => setSelectedUser(null)}
            className="text-sm text-blue-500 hover:underline"
          >
            ← Back
          </button>
        </div>
        <div
          style={{
            height: "300px",
            overflowY: "auto",
            border: "1px solid #ccc",
            padding: "10px",
            borderRadius: "8px",
            marginBottom: "10px",
          }}
        >
          {messages.map((msg) => (
            <div
              key={msg.uid}
              style={{
                textAlign: msg.senderId === user.uid ? "right" : "left",
                marginBottom: "8px",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  backgroundColor:
                    msg.senderId === user.uid ? "#DCF8C6" : "#FFF",
                  padding: "8px 12px",
                  borderRadius: 20,
                  maxWidth: "75%",
                }}
              >
                <div style={{ fontSize: 12, color: "#555" }}>
                  {msg.senderName}
                </div>
                <div>{msg.text}</div>
                {/* Optional: Show timestamp */}
                {msg.createdAt && (
                  <div style={{ fontSize: 10, color: "#888", marginTop: 2 }}>
                    {msg.createdAt?.toDate
                      ? msg.createdAt.toDate().toLocaleTimeString()
                      : ""}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={dummy}></div>
        </div>
        <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "8px" }}>
          <input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            style={{
              flexGrow: 1,
              padding: "8px 12px",
              borderRadius: "20px",
              border: "1px solid #ccc",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              backgroundColor: "#4a90e2",
              color: "white",
              border: "none",
            }}
          >
            Send
          </button>
        </form>
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto mt-8 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-gray-100">
        All Users
      </h2>
      {!selectedUser && (
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {users
            .filter(userItem => userItem.uid !== user.uid) // <-- Filter out logged-in user
            .map((userItem) => (
              <li
                key={userItem.uid}
                className="py-4 flex items-center space-x-4 cursor-pointer"
                onClick={() => handleUserClick(userItem)}
              >
                {userItem.avatarUrl ? (
                  <img
                    className="h-10 w-10 rounded-full object-cover"
                    src={userItem.avatarUrl}
                    alt={userItem.username}
                  />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-blue-400 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">
                      {userItem.username
                        ? userItem.username.charAt(0).toUpperCase()
                        : "U"}
                    </span>
                  </div>
                )}
                <div className="flex-1">
                  <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {userItem.username}
                  </span>
                  {userItem.email && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {userItem.email}
                    </p>
                  )}
                </div>
              </li>
            ))}
          {users.filter(userItem => userItem.uid !== user.uid).length === 0 && (
            <li className="py-8 text-center text-gray-500 dark:text-gray-400">
              No other users found.
            </li>
          )}
        </ul>
      )}

      {selectedUser && <ChatWindow />}
    </div>
  );
}

export default AllUsers;
