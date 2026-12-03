import React from "react";
import { createRoot } from "react-dom/client";
import OtherRequestPage from "../pages/OtherRequestPage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<OtherRequestPage />);
