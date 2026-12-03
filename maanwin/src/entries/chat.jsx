import React from "react";
import { createRoot } from "react-dom/client";
import ChatPage from "../pages/ChatPage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<ChatPage />);
