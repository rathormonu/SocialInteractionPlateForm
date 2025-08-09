import React, { useContext, useState, useEffect } from "react";

import {
  getFirestore,
  collection,
  addDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { app } from "../Firebase";
import { useNavigate, useLocation } from "react-router-dom";
import { usercontext } from "./UserContext";

const firestore = getFirestore(app);

function Post() {
  const navigate = useNavigate();
  const location = useLocation();
  const editPost = location.state?.post;
  const [isLoading, setIsLoading] = useState(false);
  const [caption, setCaption] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [image, setImage] = useState(null);

  const [captionError, setCaptionError] = useState(false);
  const [imageError, setImageError] = useState(false);

  const [isEdit, setIsEdit] = useState(false);
  const [postId, setPostId] = useState("");
  const { user, loading } = useContext(usercontext);
  console.log("this is the user : ", user);

  useEffect(() => {
    if (editPost) {
      setIsEdit(true);
      setPostId(editPost.id);
      setCaption(editPost.caption);
      setImageBase64(editPost.image);
    }
  }, [editPost]);
  const deleteImage = () => {
    if (image) {
      setImage(null);
    } else if (imageBase64) {
      setImageBase64(null);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImageError(false);
      const reader = new FileReader();
      reader.onloadend = () => setImageBase64(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    let hasError = false;
    setIsLoading(true);
    if (caption.trim() === "") {
      setCaptionError(true);
      hasError = true;
    } else {
      setCaptionError(false);
    }
    if (!image) {
      setImageError(true);
      hasError = true;
    }
    if (!imageBase64) {
      setImageError(true);
      hasError = true;
    } else {
      setImageError(false);
    }
    if (hasError) return;

    try {
      if (isEdit) {
        const ref = doc(firestore, "posts", postId);
        await updateDoc(ref, { caption, image: imageBase64 });
        alert("Post successfully updated!");
      } else {
        await addDoc(collection(firestore, "posts"), {
          caption,
          image: imageBase64,
          createdBy: user.displayName,
          createdAt: serverTimestamp(),
          createdByEmail: user.email,
          createdById: user.uid,
        });
        alert("Post successfully created!");

      }

      setCaption("");
      setImage(null);
      setImageBase64("");
      navigate("/profile");
    } catch (err) {
      console.error(err);
      alert(isEdit ? "Failed to update post." : "Failed to create post.");
    }
    finally {
      setIsLoading(false);
    }
  };

  const BackButton = () => (
    <div className="max-w-5xl mx-auto px-4 pt-4 pb-2">
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-200 to-gray-300 text-gray-800 font-semibold rounded-full hover:from-gray-300 hover:to-gray-400 transition duration-300 shadow-md"
      >
        ← Back to Home
      </button>
    </div>
  );

  if (!user && !loading) {
    return (
      <div className="max-w-xl mx-auto mt-20 px-6 py-4 bg-red-100 border-l-4 border-red-500 text-red-900 rounded-lg shadow-md animate-pulse">
        Please log in to create or edit a post.
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-12 px-8 py-10 bg-white ring-1 ring-gray-200 rounded-3xl shadow-2xl transition duration-500">
      <BackButton />
      <form className="space-y-8" onSubmit={handlePost}>
        <div>
          <label
            htmlFor="caption"
            className="block text-sm font-bold text-gray-800"
          >
            Image Caption
          </label>
          <input
            id="caption"
            type="text"
            value={caption}
            onChange={(e) => {
              setCaption(e.target.value);
              e.target.value.trim() && setCaptionError(false);
            }}
            placeholder="Write a caption..."
            className={`mt-2 w-full px-5 py-3 border ${captionError ? "border-red-500" : "border-gray-300"
              } rounded-2xl bg-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 transition duration-300`}
          />
          {captionError && (
            <p className="mt-1 text-sm text-red-500">Please enter a caption.</p>
          )}
        </div>

        <div>
          <label
            htmlFor="fileUpload"
            className="block text-sm font-bold text-gray-800"
          >
            Upload Image
          </label>
          <div
            className={`mt-3 flex items-center justify-center px-6 py-10 border-2 ${imageError ? "border-red-500" : "border-dashed border-gray-300"
              } rounded-2xl bg-gray-50 hover:bg-indigo-50 transition duration-300 relative`}
          >
            <input
              id="fileUpload"
              type="file"
              accept="image/*"
              onClick={(e) => e.stopPropagation()}
              onChange={handleImageChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <span className="text-gray-500 text-sm select-none">
              Click to select an image
            </span>
          </div>
          {/* {image && (
            <p className="mt-2 text-sm text-gray-700">
              Selected file:{" "}
              <span className="font-medium text-gray-900">{image.name}</span>
            </p>
          )} */}

          {(image || imageBase64) && (
            <>
              <p className="mt-2 text-sm text-gray-700">
                Selected file:{" "}
                <span className="font-medium text-gray-900">
                  {image
                    ? image.name
                    : imageBase64?.match(/^data:([^;]+);/)?.[1]}
                </span>
              </p>
              <button
                onClick={deleteImage}
                className="mt-3 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                style={{ position: "relative", zIndex: 10 }}
              >
                Delete Image
              </button>
            </>
          )}
          {imageError && (
            <p className="mt-1 text-sm text-red-500">
              Please select an image to upload.
            </p>
          )}
        </div>

        <button
          disabled={isLoading}
          type="submit"
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-300"
        >
          {isEdit ? "✅ Update Post" : "🚀 Post"}
        </button>
      </form>
    </div>
  );
}

export default Post;
