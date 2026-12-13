// Social links shown in the bar at the top of the map page.
// Fill in a url to show that link. An entry with an empty url is hidden.
export interface Social {
  name: "X" | "Instagram" | "Facebook";
  url: string;
}

export const SOCIALS: Social[] = [
  { name: "X", url: "https://x.com/LiveFreeCosts" },
  { name: "Instagram", url: "" },
  { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61597232427576" },
];
