import React from "react";
import { createRoot } from "react-dom/client";
import WithdrawalPage from "../pages/WithdrawalPage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<WithdrawalPage />);
