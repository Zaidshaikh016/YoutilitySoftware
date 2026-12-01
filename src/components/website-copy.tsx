"use client";
import { createContext, useContext } from "react";
const CopyContext = createContext<Record<string, string>>({});
export function WebsiteCopyProvider({
  copy,
  children,
}: {
  copy: Record<string, string>;
  children: React.ReactNode;
}) {
  return <CopyContext.Provider value={copy}>{children}</CopyContext.Provider>;
}
export const useWebsiteCopy = () => useContext(CopyContext);
