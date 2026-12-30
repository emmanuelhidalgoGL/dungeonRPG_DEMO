import { createRoot } from "react-dom/client";
import { App, Boundary } from "./ui/App";
import "./ui/style.css";
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <App />
  </Boundary>,
);
