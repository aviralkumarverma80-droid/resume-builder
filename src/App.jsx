import Dashboard from "./pages/Dashboard";
import ATSPage from "./pages/ATSPage";
import { BrowserRouter, Route, Routes } from "react-router-dom";

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/ats" element={<ATSPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
