import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Redirect from "./pages/Redirect";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/:code" element={<Redirect />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
