import { BrowserRouter, Route, Routes } from "react-router";
import Layout from "@/components/layout/Layout";
import Dashboard from "@/pages/Dashboard";
import AnalyzeResume from "@/pages/AnalyzeResume";
import Candidates from "@/pages/Candidates";
import Users from "@/pages/Users";
import Login from "./pages/Login";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analise" element={<AnalyzeResume />} />
            <Route path="/candidatos" element={<Candidates />} />
            <Route path="/usuarios" element={<Users />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
