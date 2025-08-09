import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./Home";
import Login from "./Login";
import Register from "./Register";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { app } from "../Firebase";
import Layout from "../LayOut/LayOut";
import Post from "./Post";
import Profile from "./Profile";
import ProfileEdit from "./ProfileEdit";
import AllUsers from "./AllUsers";

const auth = getAuth(app);

const Routers = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) return <div>Loading…</div>;

  return (
    <Routes>
      <Route
        path="/"
        element={user ? <Navigate to="/home" replace /> : <Login />}
      />
      <Route path="/register" element={<Register />} />

      <Route
        path="/home"
        element={
          user ? (
            <Layout>
              <Home />
            </Layout>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="/post"
        element={
          user ? (
            <Layout>
              <Post />
            </Layout>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="/allUsers"
        element={
          user ? (
            <Layout>
              <AllUsers />
            </Layout>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/profile/:id"
        element={
          user ? (
            <Layout>
              <Profile />
            </Layout>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/profileEdit"
        element={
          user ? (
            <Layout>
              <ProfileEdit />
            </Layout>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="*"
        element={<Navigate to={user ? "/home" : "/"} replace />}
      />
    </Routes>
  );
};

export default Routers;
