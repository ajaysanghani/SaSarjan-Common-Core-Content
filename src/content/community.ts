import type { CommunityContent } from "../config/types";

/**
 * The lean footer's banner and WhatsApp invite. The banner's two lines and the invite's link are the
 * owner's own words of 2027-01-01, and the banner's address those of 2027-01-02. The invite's heading,
 * text and button are written for the package. The owner approved it on 2027-01-01, after seeing
 * pictures of it on Nanha Sitara.
 */
export const communityContent: CommunityContent = {
  status: "approved",
  heading: "Bharat SaSarjan",
  tagline: "Together, let us solve the unsolved problems",
  href: "https://www.incubator.in/bharat-sasarjan",
  invite: {
    heading: "Bharat SaSarjan WhatsApp Community",
    text: "Bring an idea, a skill or a problem to solve.",
    action: "Join now",
    href: "https://chat.whatsapp.com/E1W9TrI0Doq5FlcRXYixmH?s=cl&p=a&iam=2",
  },
};
