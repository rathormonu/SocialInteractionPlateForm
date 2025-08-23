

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
  serverTimestamp,
} from "firebase/firestore";
import { app } from "../Firebase";
import { useEffect, useState, useContext } from "react";
import { usercontext } from "./UserContext";
import ChatWindow from "./ChatWindow.jsx";

function AllUsers() {
  const db = getFirestore(app);
  const usersRef = collection(db, "users");
  const { user } = useContext(usercontext); // logged-in user

  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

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
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [selectedUser, user]);

  // Send a message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedUser || !user) {
      console.error("No selected user or logged-in user");
      return;
    }
    const trimmed = newMessage.trim();
    if (!trimmed || trimmed.length === 1) return; // block empty/single-char

    try {
      const chatId = getChatId(user.uid, selectedUser.uid);
      const messagesRef = collection(db, "chats", chatId, "messages");

      // Clear input first for better UX
      setNewMessage("");

      const messageData = {
        text: trimmed,
        senderId: user.uid,
        senderName: user.username || user.displayName || user.email,
        createdAt: serverTimestamp(),
      };

      // Update both users' chat metadata
      const loggedInUserRef = doc(db, "users", user.uid);
      const selectedUserRef = doc(db, "users", selectedUser.uid);

      await Promise.all([
        // Add the message to the chat collection
        addDoc(messagesRef, messageData),

        // Update sender's chat metadata
        setDoc(loggedInUserRef, {
          chats: {
            [chatId]: {
              lastMessage: trimmed,
              lastMessageTime: serverTimestamp(),
              with: selectedUser.uid
            }
          }
        }, { merge: true }),

        // Update recipient's chat metadata
        setDoc(selectedUserRef, {
          chats: {
            [chatId]: {
              lastMessage: trimmed,
              lastMessageTime: serverTimestamp(),
              with: user.uid
            }
          }
        }, { merge: true })
      ]);

      console.log('Message sent successfully');
    } catch (error) {
      console.error("Error sending message:", error);
      setNewMessage(trimmed); // Restore the message if sending failed
      throw error; // Re-throw to handle in the UI if needed
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-gray-100">
        All Users
      </h2>
      {!selectedUser && (
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {users
            .filter((userItem) =>
              userItem.uid !== user.uid &&
              userItem.username &&
              userItem.username.trim() !== ""
            )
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
                )
                  : (
                    <div className="h-10 w-10 rounded-full bg-blue-400 flex items-center justify-center">
                      <span className="text-white font-bold text-lg">
                        {userItem.username
                          ? userItem.username.charAt(0).toUpperCase()
                          : ""}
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
          {users.filter((userItem) =>
            userItem.uid !== user.uid &&
            userItem.username &&
            userItem.username.trim() !== ""
          ).length === 0 && (
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                No users found.
              </div>
            )}
        </ul>
      )}

      {selectedUser && (
        <ChatWindow
          selectedUser={selectedUser}
          user={user}
          messages={messages}
          newMessage={newMessage}
          setNewMessage={setNewMessage}
          handleSendMessage={handleSendMessage}
          setSelectedUser={setSelectedUser}
        />
      )}
    </div>
  );
}

export default AllUsers;
