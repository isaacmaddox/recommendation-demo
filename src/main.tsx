import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <main className="max-w-[min(100%-2rem,1500px)] mx-auto">
            <App />
        </main>
    </StrictMode>
);
