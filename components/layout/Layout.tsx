import React from "react";

/**
 * Minimal Layout component used as a placeholder for pages that require a layout.
 * It simply renders its children. You can extend it later with navigation, etc.
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
