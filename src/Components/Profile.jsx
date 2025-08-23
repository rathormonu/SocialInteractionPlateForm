


// import React, { useEffect, useState } from "react";
// import { useParams, Navigate, useNavigate } from "react-router-dom";
// import { getAuth, onAuthStateChanged } from "firebase/auth";
// import { updateDoc, arrayUnion, getDoc, doc, collection, query, where, getDocs, deleteDoc } from "firebase/firestore";
// import { getFirestore } from "firebase/firestore";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import PostCard from "./PostCard";
// import ProfileEdit from "./ProfileEdit";
// import { app } from "../Firebase";

// const auth = getAuth(app);
// const db = getFirestore(app);

// export default function Profile() {
//   const { id } = useParams();
//   const [refreshKey, setRefreshKey] = useState(0);
//   const [currentUser, setCurrentUser] = useState(null);
//   const [docId, setDocId] = useState("");
//   const [formData, setFormData] = useState({
//     username: "",
//     firstname: "",
//     lastname: "",
//     contact: "",
//     email: "",
//     gender: "",
//     imageURL: "",
//     uid: "",
//   });
//   const [posts, setPosts] = useState([]);
//   const [followers, setFollowers] = useState([]);
//   const [following, setFollowing] = useState([]);
//   const [isEditingProfile, setIsEditingProfile] = useState(false);
//   const [loading, setLoading] = useState(true);

//   const navigate = useNavigate();

//   // Helper to get Firestore document ID from uid
//   async function getUserDocIdByUid(uid) {
//     const usersCol = collection(db, "users");
//     const q = query(usersCol, where("uid", "==", uid));
//     const snapshot = await getDocs(q);
//     if (!snapshot.empty) {
//       return snapshot.docs[0].id;
//     }
//     return null;
//   }

//   async function handleFollow() {
//     try {
//       if (!currentUser || !id) {
//         toast.error("User not logged in or invalid profile");
//         return;
//       }

//       // Get Firestore doc IDs for both users
//       const loggedInUserDocId = await getUserDocIdByUid(currentUser.uid);
//       const profileUserDocId = await getUserDocIdByUid(id);

//       if (!loggedInUserDocId || !profileUserDocId) {
//         toast.error("User data not found");
//         return;
//       }

//       const loggedInUserRef = doc(db, "users", loggedInUserDocId);
//       const profileUserRef = doc(db, "users", profileUserDocId);

//       // Update arrays in Firestore
//       await updateDoc(loggedInUserRef, {
//         following: arrayUnion(id),
//       });
//       await updateDoc(profileUserRef, {
//         followers: arrayUnion(currentUser.uid),
//       });

//       // Optionally, update local followers state for instant UI update
//       // setFollowers((prev) =>
//       //   prev.includes(currentUser.uid) ? prev : [...prev, currentUser.uid]
//       // );

//       toast.success("Followed successfully!");
//     } catch (error) {
//       console.error("Error in following:", error);
//       toast.error("Could not follow user");
//     }
//   }

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, (user) => {
//       setCurrentUser(user);
//     });
//     return unsubscribe;
//   }, []);

//   useEffect(() => {
//     async function fetchProfileData() {
//       if (!id) {
//         setLoading(false);
//         return;
//       }
//       try {
//         // Again get Firestore doc ID for profile user
//         const profileUserDocId = await getUserDocIdByUid(id);
//         if (!profileUserDocId) {
//           toast.error("Profile not found");
//           setLoading(false);
//           return;
//         }
//         const userRef = doc(db, "users", profileUserDocId);
//         const userSnap = await getDoc(userRef);
//         if (userSnap.exists()) {
//           const data = userSnap.data();
//           setFollowers(data.followers || []);
//           setFollowing(data.following || []);
//           setFormData({
//             username: data.username || "",
//             firstname: data.firstname || "",
//             lastname: data.lastname || "",
//             contact: data.contact || "",
//             email: data.email || "",
//             gender: data.gender || "",
//             imageURL: data.imageURL || "",
//             uid: id,
//           });
//           setDocId(userSnap.id);
//         } else {
//           toast.error("Profile data not found");
//         }
//       } catch (err) {
//         console.error("Error fetching profile data:", err);
//         toast.error("Could not load profile data");
//       }
//       setLoading(false);
//     }
//     fetchProfileData();
//   }, [id, refreshKey]);

//   useEffect(() => {
//     if (!formData.uid) return;
//     (async () => {
//       try {
//         const postsRef = collection(db, "posts");
//         const q = query(postsRef, where("createdById", "==", formData.uid));
//         const snap = await getDocs(q);
//         const arr = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
//         arr.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
//         setPosts(arr);
//       } catch (err) {
//         console.error("Error loading posts:", err);
//         toast.error("Failed to load posts");
//       }
//     })();
//   }, [formData.uid, refreshKey]);

//   const deletePost = async (postId) => {
//     if (!window.confirm("Delete this post?")) return;
//     try {
//       await deleteDoc(doc(db, "posts", postId));
//       toast.success("Post deleted");
//       setPosts(posts.filter((p) => p.id !== postId));
//     } catch (err) {
//       console.error("Error deleting post:", err);
//       toast.error("Could not delete");
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen flex justify-center items-center bg-gray-50">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
//       </div>
//     );
//   }

//   if (!currentUser) {
//     return <Navigate to="/login" replace />;
//   }

//   const isOwnProfile = currentUser.uid === id;
//   const isFollowing = following.includes(currentUser.uid) || following.includes(id);

//   if (isEditingProfile) {
//     return (
//       <ProfileEdit
//         existingUser={formData}
//         docId={docId}
//         onFinish={() => {
//           setIsEditingProfile(false);
//           setRefreshKey((k) => k + 1);
//         }}
//       />
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 overflow-hidden">
//       <div className="max-w-5xl mx-auto px-4 py-8 h-screen">
//         <div className="bg-white rounded-xl shadow-md overflow-hidden">
//           <div className="sticky top-0 z-10 bg-white shadow h-48 bg-gradient-to-r from-blue-400 to-purple-500 ">
//             <div className="max-w-5xl mx-auto px-4 py-4 flex">
//               <button
//                 onClick={() => navigate("/")}
//                 className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
//               >
//                 ← Back to Home
//               </button>
//             </div>
//             <div className="absolute -bottom-16 left-8">
//               <img
//                 src={formData.imageURL}
//                 alt="Profile"
//                 className="w-32 h-32 rounded-full border-4 border-white object-cover shadow-lg"
//               />
//             </div>
//           </div>
//           <div className="pt-20 px-8 pb-8">
//             <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
//               <div>
//                 <h2 className="text-3xl font-bold text-gray-800">
//                   {formData.username || "User"}
//                 </h2>
//                 <p className="text-gray-600 mt-1">
//                   {formData.firstname} {formData.lastname}
//                 </p>
//                 <p className="text-gray-500 text-sm">{formData.email}</p>
//               </div>

//               {isOwnProfile ? (
//                 <button
//                   onClick={() => setIsEditingProfile(true)}
//                   className="px-6 py-2.5 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors focus:ring-2 focus:ring-blue-300 focus:ring-offset-2"
//                 >
//                   Edit Profile
//                 </button>
//               ) : (
//                 <button
//                   onClick={() => handleFollow()}
//                   disabled={isFollowing}
//                   className={`px-6 py-2.5 font-medium rounded-lg transition-colors focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 ${isFollowing
//                     ? "bg-gray-400 cursor-not-allowed text-white"
//                     : "bg-blue-500 text-white hover:bg-blue-600"
//                     }`}
//                 >
//                   {isFollowing ? "Following" : "Follow"}
//                 </button>
//               )}
//             </div>
//             <div className="flex space-x-8 border-b border-gray-200 pb-4 mb-6">
//               <div className="text-center">
//                 <span className="block font-bold text-xl">{posts.length}</span>
//                 <span className="text-gray-600">Posts</span>
//               </div>
//               <div className="text-center">
//                 <span className="block font-bold text-xl">{following.length}</span>
//                 <span className="text-gray-600">Following</span>
//               </div>
//               <div className="text-center">
//                 <span className="block font-bold text-xl">{followers.length}</span>
//                 <span className="text-gray-600">Followers</span>
//               </div>
//             </div>

//             <div className="user-posts max-h-[calc(100vh-32rem)] overflow-y-auto pr-2">
//               {posts.length === 0 ? (
//                 <div className="py-16 flex flex-col items-center justify-center text-center">
//                   <div className="bg-gray-100 p-4 rounded-full mb-4"></div>
//                   <h3 className="text-xl font-medium text-gray-800">
//                     No Posts Yet
//                   </h3>
//                   <p className="text-gray-500 mt-2 max-w-sm">
//                     When you share photos, they’ll appear on your profile.
//                   </p>
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-1 gap-6">
//                   {posts.map((post) => (
//                     <div key={post.id} className="relative">
//                       <PostCard
//                         id={post.id}
//                         createdBy={formData.username}
//                         createdAt={post.createdAt}
//                         image={post.image}
//                         caption={post.caption}
//                         currentUser={currentUser}
//                         onDelete={deletePost}
//                         onEdit={() => navigate("/post", { state: { post } })}
//                       />
//                       {isOwnProfile && (
//                         <div className="absolute top-2 right-2 flex space-x-2">
//                           <button
//                             onClick={() =>
//                               navigate("/post", { state: { post } })
//                             }
//                             className="px-2 py-1 bg-yellow-400 text-white text-sm rounded hover:bg-yellow-500"
//                           >
//                             Edit
//                           </button>
//                           <button
//                             onClick={() => deletePost(post.id)}
//                             className="px-2 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
//                           >
//                             Delete
//                           </button>
//                         </div>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//         <ToastContainer />
//       </div>
//     </div>
//   );
// }



import React, { useEffect, useState } from "react";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { updateDoc, arrayUnion, getDoc, doc, collection, query, where, getDocs, deleteDoc } from "firebase/firestore";
import { getFirestore } from "firebase/firestore";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import PostCard from "./PostCard";
import ProfileEdit from "./ProfileEdit";
import { app } from "../Firebase";

const auth = getAuth(app);
const db = getFirestore(app);

export default function Profile() {
  const { id } = useParams();
  const [refreshKey, setRefreshKey] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const [docId, setDocId] = useState("");
  const [formData, setFormData] = useState({
    username: "",
    firstname: "",
    lastname: "",
    contact: "",
    email: "",
    gender: "",
    imageURL: "",
    uid: "",
  });
  const [posts, setPosts] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [myFollowing, setMyFollowing] = useState([]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // Helper to get Firestore document ID from uid
  async function getUserDocIdByUid(uid) {
    const usersCol = collection(db, "users");
    const q = query(usersCol, where("uid", "==", uid));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      return snapshot.docs[0].id;
    }
    return null;
  }

  async function handleFollow() {
    try {
      if (!currentUser || !id) {
        toast.error("User not logged in or invalid profile");
        return;
      }
      // Get Firestore doc IDs for both users
      const loggedInUserDocId = await getUserDocIdByUid(currentUser.uid);
      const profileUserDocId = await getUserDocIdByUid(id);

      if (!loggedInUserDocId || !profileUserDocId) {
        toast.error("User data not found");
        return;
      }
      const loggedInUserRef = doc(db, "users", loggedInUserDocId);
      const profileUserRef = doc(db, "users", profileUserDocId);

      // Update arrays in Firestore
      await updateDoc(loggedInUserRef, {
        following: arrayUnion(id),
      });
      await updateDoc(profileUserRef, {
        followers: arrayUnion(currentUser.uid),
      });

      // After following, refresh both profile followers and your own following
      setRefreshKey((k) => k + 1);

      toast.success("Followed successfully!");
    } catch (error) {
      console.error("Error in following:", error);
      toast.error("Could not follow user");
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return unsubscribe;
  }, []);

  // Fetch the viewed profile's data
  useEffect(() => {
    async function fetchProfileData() {
      if (!id) {
        setLoading(false);
        return;
      }
      try {
        const profileUserDocId = await getUserDocIdByUid(id);
        if (!profileUserDocId) {
          toast.error("Profile not found");
          setLoading(false);
          return;
        }
        const userRef = doc(db, "users", profileUserDocId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          setFollowers(data.followers || []);
          setFollowing(data.following || []);
          setFormData({
            username: data.username || "",
            firstname: data.firstname || "",
            lastname: data.lastname || "",
            contact: data.contact || "",
            email: data.email || "",
            gender: data.gender || "",
            imageURL: data.imageURL || "",
            uid: id,
          });
          setDocId(userSnap.id);
        } else {
          toast.error("Profile data not found");
        }
      } catch (err) {
        console.error("Error fetching profile data:", err);
        toast.error("Could not load profile data");
      }
      setLoading(false);
    }
    fetchProfileData();
  }, [id, refreshKey]);

  // Fetch posts for profile
  useEffect(() => {
    if (!formData.uid) return;
    (async () => {
      try {
        const postsRef = collection(db, "posts");
        const q = query(postsRef, where("createdById", "==", formData.uid));
        const snap = await getDocs(q);
        const arr = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        arr.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
        setPosts(arr);
      } catch (err) {
        console.error("Error loading posts:", err);
        toast.error("Failed to load posts");
      }
    })();
  }, [formData.uid, refreshKey]);

  // Fetch logged-in user's following array
  useEffect(() => {
    if (!currentUser) return;
    (async () => {
      const myDocId = await getUserDocIdByUid(currentUser.uid);
      if (myDocId) {
        const myDocSnap = await getDoc(doc(db, "users", myDocId));
        if (myDocSnap.exists()) {
          const data = myDocSnap.data();
          setMyFollowing(data.following || []);
        }
      }
    })();
  }, [currentUser, refreshKey]);

  const deletePost = async (postId) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deleteDoc(doc(db, "posts", postId));
      toast.success("Post deleted");
      setPosts(posts.filter((p) => p.id !== postId));
    } catch (err) {
      console.error("Error deleting post:", err);
      toast.error("Could not delete");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const isOwnProfile = currentUser.uid === id;
  // Use logged-in user's following array to determine following status
  const isFollowing = myFollowing.includes(id);

  if (isEditingProfile) {
    return (
      <ProfileEdit
        existingUser={formData}
        docId={docId}
        onFinish={() => {
          setIsEditingProfile(false);
          setRefreshKey((k) => k + 1);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 py-8 h-screen">
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="sticky top-0 z-10 bg-white shadow h-48 bg-gradient-to-r from-blue-400 to-purple-500 ">
            <div className="max-w-5xl mx-auto px-4 py-4 flex">
              <button
                onClick={() => navigate("/")}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                ← Back to Home
              </button>
            </div>
            <div className="absolute -bottom-16 left-8">
              <img
                src={formData.imageURL}
                alt="Profile"
                className="w-32 h-32 rounded-full border-4 border-white object-cover shadow-lg"
              />
            </div>
          </div>
          <div className="pt-20 px-8 pb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-800">
                  {formData.username || "User"}
                </h2>
                <p className="text-gray-600 mt-1">
                  {formData.firstname} {formData.lastname}
                </p>
                <p className="text-gray-500 text-sm">{formData.email}</p>
              </div>

              {isOwnProfile ? (
                <button
                  onClick={() => setIsEditingProfile(true)}
                  className="px-6 py-2.5 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors focus:ring-2 focus:ring-blue-300 focus:ring-offset-2"
                >
                  Edit Profile
                </button>
              ) : (
                <button
                  onClick={handleFollow}
                  disabled={isFollowing}
                  className={`px-6 py-2.5 font-medium rounded-lg transition-colors focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 ${
                    isFollowing
                      ? "bg-gray-400 cursor-not-allowed text-white"
                      : "bg-blue-500 text-white hover:bg-blue-600"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              )}
            </div>
            <div className="flex space-x-8 border-b border-gray-200 pb-4 mb-6">
              <div className="text-center">
                <span className="block font-bold text-xl">{posts.length}</span>
                <span className="text-gray-600">Posts</span>
              </div>
              <div className="text-center">
                <span className="block font-bold text-xl">{following.length}</span>
                <span className="text-gray-600">Following</span>
              </div>
              <div className="text-center">
                <span className="block font-bold text-xl">{followers.length}</span>
                <span className="text-gray-600">Followers</span>
              </div>
            </div>

            <div className="user-posts max-h-[calc(100vh-32rem)] overflow-y-auto pr-2">
              {posts.length === 0 ? (
                <div className="py-16 flex flex-col items-center justify-center text-center">
                  <div className="bg-gray-100 p-4 rounded-full mb-4"></div>
                  <h3 className="text-xl font-medium text-gray-800">
                    No Posts Yet
                  </h3>
                  <p className="text-gray-500 mt-2 max-w-sm">
                    When you share photos, they’ll appear on your profile.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {posts.map((post) => (
                    <div key={post.id} className="relative">
                      <PostCard
                        id={post.id}
                        createdBy={formData.username}
                        createdAt={post.createdAt}
                        image={post.image}
                        caption={post.caption}
                        currentUser={currentUser}
                        onDelete={deletePost}
                        onEdit={() => navigate("/post", { state: { post } })}
                      />
                      {isOwnProfile && (
                        <div className="absolute top-2 right-2 flex space-x-2">
                          <button
                            onClick={() =>
                              navigate("/post", { state: { post } })
                            }
                            className="px-2 py-1 bg-yellow-400 text-white text-sm rounded hover:bg-yellow-500"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deletePost(post.id)}
                            className="px-2 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <ToastContainer />
      </div>
    </div>
  );
}
