import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";

import { app } from "./Firebase";

import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import Register from "./Components/Register";
import Login from "./Components/Login";
import Routers from "./Components/Routers";
const auth = getAuth(app);

function App() {
  return (
    <>
      <Routers />
    </>
  );
}

export default App;
