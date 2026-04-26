import { Route, Routes } from "react-router-dom";
import HomePage from "./Pages/HomePage";
import Signup from "./Pages/Signup";
import Login from "./Pages/Login";
import Profile from "./Components/Profile";
import Settings from "./Components/Settings";
import MotivationPage from "./Pages/MotivationPage";
import TradesJournal from "./Components/TradesJournal";
import AiDecisionPage from "./Pages/AiDecisionPage";

function App() {
  return (
   <>
   <Routes>
   <Route path="/" element={<HomePage />}></Route>
   <Route path="/signup" element={<Signup />}></Route>
   <Route path="/login" element={<Login />}></Route>
   <Route path="/profile" element={<Profile />}></Route>
   <Route path="/settings" element={<Settings />}></Route>
   <Route path="/motivation" element={<MotivationPage />}></Route>
   <Route path="/trades-journal" element={<TradesJournal />}></Route>
   <Route path="/ai-decision" element={<AiDecisionPage />}></Route>
   </Routes>
   </>
  )
}

export default App
