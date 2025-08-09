import React, { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import PostCard from "./PostCard";
import SearchByCharacter from "./SearchByCharacter";

import { app } from "../Firebase";
import { Navigate, useNavigate } from "react-router-dom";
const auth = getAuth(app);

import {
  getFirestore,
  collection,
  query,
  orderBy,
  getDocs,
  limit,
  startAfter,
} from "firebase/firestore";

const firestore = getFirestore(app);

const Home = () => {
  const [lastVisible, setLastVisible] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);
  console.log(user);

  useEffect(() => {
    const getPosts = async () => {
      const q = query(
        collection(firestore, "posts"),
        orderBy("createdAt", "desc"),
        limit(5)
      );
      const snap = await getDocs(q);
      setPosts(snap.docs);
      setLastVisible(snap.docs[snap.docs.length - 1]);
    };
    getPosts().catch(console.error);
  }, []);

  const loadMorePosts = async () => {
    if (!lastVisible || loadingMore) return;
    setLoadingMore(true);
    const q = query(
      collection(firestore, "posts"),
      orderBy("createdAt", "desc"),
      startAfter(lastVisible),
      limit(5)
    );
    const snap = await getDocs(q);
    setPosts((prev) => [...prev, ...snap.docs]);
    setLastVisible(snap.docs[snap.docs.length - 1] || lastVisible);
    setLoadingMore(false);
  };

  useEffect(() => {
    const onScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 200;
      if (nearBottom) loadMorePosts();
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastVisible, loadingMore]);

  if (!loading && !user) {
    return <Navigate to="/" />;
  }
  return (
    <div>
      <div>
        {loadingMore && <p className="text-center py-4">Loading more…</p>}
      </div>
      <div
        className="
          sticky top-0 z-20
          bg-white
          p-4
        
          shadow-sm
        "
      >
        <SearchByCharacter />
      </div>
      <div>
        {posts?.map((post) => (
          <PostCard
            key={post.id}
            id={post.id}
            createdBy={post.data().createdBy}
            createdById={post.data().createdById}
            createdAt={post.data().createdAt}
            image={post.data().image}
            caption={post.data().caption}
            likedBy={post.data().likedBy || []}
            comments={post.data().comments || []}
            currentUser={user}
          />
        ))}
      </div>
    </div>
  );
};

export default Home;
