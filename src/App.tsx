import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Login";
import Signup from "./Signup";
import Dashboard from "./Dashboard";
import MyBlogs from "./MyBlogs";
import View from "./view"; 

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/myblogs" element={<MyBlogs />} />
        <Route path="/view" element={<View />} /> 
      </Routes>
    </Router>
  );
}
