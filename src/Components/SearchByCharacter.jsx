import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { collection, getDocs, getFirestore } from "firebase/firestore";

import { app } from "../Firebase";
const db = getFirestore(app);

function SearchByCharacter() {
  const [input, setInput] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchAndFilter = useCallback(async () => {
    if (input.length >= 1) {
      setLoading(true);
      try {
        const usersSnap = await getDocs(collection(db, "users"));

        const allUsers = usersSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        const filtered = allUsers.filter((u) => {
          // Check if username exists and matches the search
          return u.username &&
            typeof u.username === 'string' &&
            u.username.toLowerCase().includes(input.toLowerCase());
        });

        setUsers(filtered);
      } catch (err) {
        console.error("Error fetching users:", err);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    } else {
      setUsers([]);
    }
  }, [input]);

  useEffect(() => {
    // Add debounce to prevent too many requests
    const timeoutId = setTimeout(() => {
      fetchAndFilter();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [fetchAndFilter]);

  const handleUserClick = (id) => {
    navigate(`/profile/${id}`);
  };

  return (
    <div className="w-full relative">
      <div
        className="
          relative
          rounded-lg
          bg-gray-50
          focus-within:ring-2 focus-within:ring-blue-500
          transition
          shadow-sm
      "
      >
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 text-gray-400 -translate-y-1/2" />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search username…"
          className="
            block w-full
            pl-10 pr-4 py-2
            bg-transparent
            rounded-lg
            placeholder-gray-400
            focus:outline-none
          "
        />
      </div>

      <div
        className="
        absolute left-0 right-0 mt-1
        bg-white border border-gray-200 rounded-lg
        shadow-lg
        max-h-60 overflow-auto
        z-10
      "
      >
        {loading ? (
          <div className="px-4 py-2 text-gray-500">Loading...</div>
        ) : users.length > 0 ? (
          users.map((u) => (
            <div
              key={u.id}
              onClick={() => handleUserClick(u.id)}
              className="
                px-4 py-2
                hover:bg-blue-50 hover:text-blue-700
                cursor-pointer
                text-gray-800
                flex items-center gap-2
              "
            >
              {u.avatarUrl && (
                <img
                  src={u.avatarUrl}
                  alt={u.username}
                  className="w-8 h-8 rounded-full"
                />
              )}
              <div>
                <div className="font-medium">{u.username}</div>
                {u.email && (
                  <div className="text-sm text-gray-500">{u.email}</div>
                )}
              </div>
            </div>
          ))
        ) : input.length >= 1 ? (
          <div className="px-4 py-2 text-gray-500 italic">No users found.</div>
        ) : null}
      </div>
    </div>
  );
}

export default SearchByCharacter;
