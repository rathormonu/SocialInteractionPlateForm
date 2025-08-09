import React, { useContext } from "react";
import { NavLink } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";
import { app } from "../Firebase";
import { FaComment } from "react-icons/fa";

const auth = getAuth(app);

import { FaHome, FaUser, FaCog, FaSignOutAlt } from "react-icons/fa";
import { usercontext } from "./UserContext";

const Sidebar = () => {


  const { user } = useContext(usercontext);

  const linkClasses = ({ isActive }) =>
    `flex items-center space-x-3 py-2 px-4 rounded-lg hover:text-blue-600 ${isActive ? "text-white bg-blue-600" : "text-gray-700"
    }`;

  return (
    <div className="w-64 bg-white h-screen shadow-xl p-6 sticky top-0">
      <h2 className="text-3xl font-bold mb-10 text-blue-600 text-center">
        Social Interaction Platform
      </h2>
      <nav className="space-y-4 text-lg font-medium">
        <NavLink to="/home" className={linkClasses}>
          <FaHome /> <span>Home</span>
        </NavLink>

        <NavLink
          to={user ? `/profile/${user.uid}` : "/profile"}
          className={linkClasses}
        >
          <FaUser /> <span>Profile</span>
        </NavLink>

        <NavLink to="/post" className={linkClasses}>
          <FaCog /> <span>Post</span>
        </NavLink>
        <NavLink to="/allUsers" className={linkClasses}>
          <FaComment /> <span>Chat</span>
        </NavLink>
        <NavLink to="/" className={linkClasses}>
          <FaSignOutAlt />{" "}
          <span>
            <button onClick={() => signOut(auth)}>Logout</button>
          </span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;
