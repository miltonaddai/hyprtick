import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import Terminal from "@/pages/Terminal";
import Leaderboard from "@/pages/Leaderboard";
import Vault from "@/pages/Vault";
import Portfolio from "@/pages/Portfolio";
import Landing from "@/pages/Landing";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route index element={<Landing />} />
        <Route element={<AppShell />}>
          <Route path="trade" element={<Terminal />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="vault" element={<Vault />} />
          <Route path="portfolio" element={<Portfolio />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
