import React from "react";
import { createRoot } from "react-dom/client";
import AdminPage from "../pages/AdminPage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<AdminPage />);
