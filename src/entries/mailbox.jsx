import React from "react";
import { createRoot } from "react-dom/client";
import MailboxPage from "../pages/MailboxPage";

const mountNode = document.getElementById("root");
if (mountNode) mountNode.remove();
createRoot(document.body).render(<MailboxPage />);
