import { useEffect } from "react";

// Renders the original page markup exactly, then mounts page behaviour.
export default function RawPage({ html, mount }) {
  useEffect(() => {
    if (typeof mount !== "function") return undefined;
    const cleanup = mount();
    return typeof cleanup === "function" ? cleanup : undefined;
  }, [mount]);

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
