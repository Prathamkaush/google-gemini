import React, { useContext } from "react";
import Sidebar from "./components/sidebar/sidebar";
import Main from "./components/main/main";
import Auth from "./components/auth/Auth";
import { AppContext } from "./context/context.jsx";



const App = () => {
  const { user } = useContext(AppContext);

  return <>{user ? (<><Sidebar /><Main /></>) : <Auth />}</>;
};

export default App;
