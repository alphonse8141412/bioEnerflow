import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { RandomDataProvider } from "./hooks/use-random-data";

createRoot(document.getElementById("root")!).render(
  <RandomDataProvider>
    <App />
  </RandomDataProvider>,
);
