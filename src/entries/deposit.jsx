import React from "react";
import { createRoot } from "react-dom/client";
import DepositPage from "../pages/DepositPage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<DepositPage />);
