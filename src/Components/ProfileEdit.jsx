import { useState, useEffect, useRef } from "react";
import {
  getAuth,
  onAuthStateChanged,
  updateEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
} from "firebase/firestore";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { app } from "../Firebase";

const db = getFirestore(app);
const auth = getAuth(app);

export default function ProfileEdit({ onFinish }) {
  const [user, setUser] = useState(null);
  const [docId, setDocId] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    firstname: "",
    lastname: "",
    contact: "",
    email: "",
    gender: "",
    password: "",
    currentPassword: "",
    imageURL: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (current) => {
      if (current) {
        setUser(current);
        try {
          const usersCol = collection(db, "users");
          const q = query(usersCol, where("uid", "==", current.uid));
          const snapshot = await getDocs(q);
          if (!snapshot.empty) {
            const docSnap = snapshot.docs[0];
            setDocId(docSnap.id);
            const data = docSnap.data();
            setFormData({
              username: data.username || current.displayName || "",
              firstname: data.firstname || "",
              lastname: data.lastname || "",
              contact: data.contact || "",
              email: current.email || "",
              gender: data.gender || "",
              password: "",
              currentPassword: "",
              imageURL: data.imageURL || current.photoURL || "",
            });
          } else {
            toast.error("Profile data not found");
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
          toast.error("Could not load profile data");
        }
      }
    });
    return unsubscribe;
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = () => fileInputRef.current.click();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return toast.error("Please select an image file");
    if (file.size > 5 * 1024 * 1024)
      return toast.error("Image size should be less than 5MB");

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, imageURL: reader.result }));
      toast.success("Image loaded successfully!");
    };
    reader.onerror = () => toast.error("Failed to read image file");
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || !docId) {
      toast.error("User not loaded");
      return;
    }
    if (!formData.username.trim()) {
      toast.error("Username is required");
      return;
    }
    if (!formData.currentPassword) {
      toast.error("Enter current password to update profile");
      return;
    }

    setIsLoading(true);
    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        formData.currentPassword
      );
      await reauthenticateWithCredential(user, credential).catch((authErr) => {
        console.error("Re-authentication failed:", authErr);
        throw new Error("Wrong user password");
      });

      const emailChanged = formData.email && formData.email !== user.email;
      const passwordChanged =
        formData.password && formData.password.length >= 6;

      if (emailChanged) {
        await updateEmail(user, formData.email).catch((err) => {
          console.error("Error updating email:", err);
          throw new Error("Failed to update email");
        });
      }
      if (passwordChanged) {
        await updatePassword(user, formData.password).catch((err) => {
          console.error("Error updating password:", err);
          throw new Error("Failed to update password");
        });
      }

      const userRef = doc(db, "users", docId);
      const updateData = {
        username: formData.username,
        firstname: formData.firstname,
        lastname: formData.lastname,
        contact: formData.contact,
        gender: formData.gender,
        imageURL: formData.imageURL,
        email: formData.email,
        uid: user.uid,
      };
      if (passwordChanged) updateData.password = formData.password;

      await updateDoc(userRef, updateData).catch((err) => {
        console.error("Error updating Firestore:", err);
        throw new Error("Failed to update profile in database");
      });

      toast.success("Profile updated successfully!");
      setTimeout(onFinish, 1500);
    } catch (err) {
      console.error("Profile update error:", err.message || err);
      toast.error(err.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-8 flex flex-col items-center">
              <img
                src={formData.imageURL || "https://via.placeholder.com/150"}
                alt="Profile"
                className="w-32 h-32 rounded-full border-2 object-cover"
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={handleFileSelect}
                disabled={isLoading}
                className="mt-4 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Change Photo
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  placeholder="Enter current password"
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter new password (min 6 chars)"
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  name="firstname"
                  value={formData.firstname}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastname"
                  value={formData.lastname}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Contact
                </label>
                <input
                  type="text"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="mt-8 flex space-x-4">
              <button
                type="submit"
                disabled={isLoading}
                className={`flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg ${
                  isLoading
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:bg-blue-600"
                }`}
              >
                {isLoading ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={onFinish}
                className="flex-1 px-6 py-3 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
}
