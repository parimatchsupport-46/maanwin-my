import React from "react";
import { createRoot } from "react-dom/client";
import TermsPage from "../pages/TermsPage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<TermsPage />);
