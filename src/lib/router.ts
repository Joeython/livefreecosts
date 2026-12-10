import { useEffect, useState } from "react";

/** Hash routes: #/ , #/flag/HB1480 , #/bills , #/records , #/records/687 , #/methodology[/section] , #/sources[/section] */
export function parseHash(hash: string): string[] {
  return hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
}

export function useHashRoute(): string[] {
  const [parts, setParts] = useState<string[]>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setParts(parseHash(window.location.hash));
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return parts;
}

export const href = {
  home: "#/",
  flag: (id: string) => `#/flag/${encodeURIComponent(id)}`,
  bills: "#/bills",
  records: "#/records",
  record: (id: string) => `#/records/${encodeURIComponent(id)}`,
  methodology: (section?: string) => (section ? `#/methodology/${section}` : "#/methodology"),
  sources: (section?: string) => (section ? `#/sources/${section}` : "#/sources"),
};
