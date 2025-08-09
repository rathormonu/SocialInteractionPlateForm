import { getAuth, onAuthStateChanged } from "firebase/auth";
import { createContext, useEffect, useState } from "react";
import { app } from "../Firebase";
const auth = getAuth(app);

export const usercontext = createContext();
function UserProvider({ children }) {
  const [user, setUser] = useState();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        setLoading(false);
      } else {
        setUser(null);
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);
  return (
    <>
      <usercontext.Provider value={{ user, setUser, loading, setLoading }}>
        {children}
      </usercontext.Provider>
    </>
  );
}
export default UserProvider;
