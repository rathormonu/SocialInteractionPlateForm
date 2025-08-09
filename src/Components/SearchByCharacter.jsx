import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { collection, getDocs, getFirestore } from "firebase/firestore";

import { app } from "../Firebase";
const db = getFirestore(app);

function SearchByCharacter() {
  const [input, setInput] = useState("");
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchAndFilter() {
      if (input.length >= 1) {
        try {
          const usersSnap = await getDocs(collection(db, "users"));

          const allUsers = usersSnap.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          const filtered = allUsers.filter((u) =>
            u.username.toLowerCase().includes(input.toLowerCase())
          );
          setUsers(filtered);
        } catch (err) {
          console.error("Error fetching users:", err);
          setUsers([]);
        }
      } else {
        setUsers([]);
      }
    }

    fetchAndFilter();
  }, [input]);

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
        {users.length > 0 ? (
          users.map((u) => (
            <div
              key={u.id}
              onClick={() => handleUserClick(u.uid)}
              className="
                px-4 py-2
                hover:bg-blue-50 hover:text-blue-700
                cursor-pointer
                text-gray-800
              "
            >
              {u.username}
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
