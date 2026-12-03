import React from "react";
import { createRoot } from "react-dom/client";
import HomePage from "../pages/HomePage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<HomePage />);
