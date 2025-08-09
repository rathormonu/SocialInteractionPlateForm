import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getFirestore,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  onSnapshot,
} from "firebase/firestore";
import { app } from "../Firebase";

const db = getFirestore(app);

function PostCard({
  id,
  createdBy,
  createdById,
  createdAt,
  image,
  caption,
  currentUser,
  onDelete,
  onEdit,
}) {
  const [post, setPost] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");
  const navigate = useNavigate();
  function handleShare() {
    navigate("/allUsers");
  }

  useEffect(() => {
    const postRef = doc(db, "posts", id);
    const unsubscribe = onSnapshot(postRef, (snap) => {
      if (snap.exists()) {
        setPost(snap.data());
      }
    });
    return () => unsubscribe();
  }, [id]);

  if (!post) return <div>Loading…</div>;

  const { likedBy = [], comments = [] } = post;
  const name = currentUser?.displayName || currentUser?.email;
  const isLiked = name ? likedBy.includes(name) : false;
  const likesCount = likedBy.length;

  const handleLike = async () => {
    if (!currentUser) return;
    const postRef = doc(db, "posts", id);
    try {
      await updateDoc(postRef, {
        likedBy: isLiked ? arrayRemove(name) : arrayUnion(name),
      });
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const handleAddComment = async () => {
    if (!currentUser || !newCommentText.trim()) return;
    const commentObj = {
      id: Date.now().toString(),
      user: name,
      text: newCommentText.trim(),
    };
    const postRef = doc(db, "posts", id);
    try {
      await updateDoc(postRef, { comments: arrayUnion(commentObj) });
      setNewCommentText("");
    } catch (err) {
      console.error("Failed to add comment:", err);
    }
  };

  const handleDeleteComment = async (comment) => {
    const postRef = doc(db, "posts", id);
    try {
      await updateDoc(postRef, { comments: arrayRemove(comment) });
    } catch (err) {
      console.error("Failed to delete comment:", err);
    }
  };

  return (
    <div className="max-w-md mx-auto my-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
      <div className="flex items-center px-4 py-3">
        {createdBy?.avatarUrl ? (
          <Link to={`/profile/${createdById}`}>
            <img
              className="h-10 w-10 rounded-full object-cover cursor-pointer"
              src={createdBy.avatarUrl}
              alt={createdBy}
            />
          </Link>
        ) : (
          <Link to={`/profile/${createdBy}`}>
            <div className="h-10 w-10 rounded-full bg-blue-300 dark:bg-blue-600 flex items-center justify-center cursor-pointer">
              <span className="text-white dark:text-gray-100 font-bold text-lg">
                {createdBy.charAt(0).toUpperCase()}
              </span>
            </div>
          </Link>
        )}
        <div className="ml-3">
          <Link to={`/profile/${createdById}`}>
            {" "}
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 cursor-pointer">
              {createdBy}
            </p>
          </Link>
          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
            <span>{createdAt?.toDate().toLocaleString()}</span>
          </div>
        </div>
      </div>

      <img
        onClick={handleLike}
        className="w-full h-64 object-cover cursor-pointer"
        src={image}
        alt="Post"
      />

      <div className="px-4 py-2">
        <p className="text-gray-800 dark:text-gray-200">
          <Link
            to={`/profile/${createdBy}`}
            className="font-semibold cursor-pointer"
          >
            {createdBy}
          </Link>{" "}
          {caption}
        </p>
      </div>

      <div className="px-4 py-2 flex items-center justify-between border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleLike}
            className={`flex items-center focus:outline-none ${
              isLiked ? "text-red-500" : "text-gray-500 hover:text-red-500"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-1"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 18.343l-6.828-6.828a4 4 0 010-5.656z" />
            </svg>
            <span className="text-sm font-medium">
              {likesCount} {likesCount === 1 ? "Like" : "Likes"}
            </span>
          </button>

          <button
            onClick={() => setShowComments((v) => !v)}
            className="flex items-center text-gray-500 hover:text-blue-500 focus:outline-none"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-1"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M18 10c0 3.866-3.582 7-8 7a8.917 8.917 0 01-4-.9L2 17l1.9-4.4A6.97 6.97 0 012 10c0-3.866 3.582-7 8-7s8 3.134 8 7z" />
            </svg>
            <span className="text-sm font-medium">{comments.length}</span>
          </button>
          <button
            onClick={handleShare}
            className="flex items-center text-gray-500 hover:text-green-500 focus:outline-none"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-1"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M15 8a3 3 0 00-2.4 1.2l-5.5-2.4A3 3 0 004 5a3 3 0 00-.7 5.9l5.6 2.4a3 3 0 100 2.2l-5.6 2.4A3 3 0 104 15a3 3 0 002.4-1.2l5.5-2.4a3 3 0 100-2.2l5.5-2.4A3 3 0 1015 8z" />
            </svg>
            <span className="text-sm font-medium">Share</span>
          </button>
        </div>
      </div>

      {showComments && (
        <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <div className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 px-3 py-2 rounded-full border border-gray-300 dark:border-gray-600 focus:outline-none"
            />
            <button
              onClick={handleAddComment}
              className="px-4 py-2 bg-blue-500 text-white rounded-full text-sm font-medium hover:bg-blue-600"
            >
              Post
            </button>
          </div>

          {comments.map((c) => (
            <div key={c.id} className="flex items-start space-x-3 py-2">
              <div className="flex-1">
                <p className="text-sm">
                  <Link
                    to={`/profile/${c.user}`}
                    className="font-semibold text-gray-900 dark:text-gray-100 cursor-pointer"
                  >
                    {c.user}
                  </Link>{" "}
                  <span className="text-gray-800 dark:text-gray-200">
                    {c.text}
                  </span>
                </p>
              </div>
              {(currentUser?.displayName === c.user ||
                currentUser?.email === c.user) && (
                <button
                  onClick={() => handleDeleteComment(c)}
                  className="text-red-500 hover:text-red-700 focus:outline-none text-sm"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
          <div className="flex space-x-2">
            {onEdit && (
              <button
                onClick={() => onEdit(post)}
                className="px-3 py-1 bg-yellow-400 rounded hover:bg-yellow-500 text-sm font-medium"
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(id)}
                className="px-3 py-1 bg-red-500 rounded hover:bg-red-600 text-sm font-medium text-white"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PostCard;
