import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/literata";
import "@fontsource-variable/jetbrains-mono";
import { ThemeProvider } from "./context/ThemeProvider.jsx";
import { CourseSyncProvider } from "./context/CourseSyncProvider.jsx";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <CourseSyncProvider>
          <App />
        </CourseSyncProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
