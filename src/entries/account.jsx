import React from "react";
import { createRoot } from "react-dom/client";
import AccountPage from "../pages/AccountPage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<AccountPage />);
