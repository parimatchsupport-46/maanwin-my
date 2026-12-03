import React from "react";
import { createRoot } from "react-dom/client";
import AboutPage from "../pages/AboutPage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<AboutPage />);
