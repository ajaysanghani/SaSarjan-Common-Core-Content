import type { CommunityContent } from "../config/types";

/**
 * The lean footer's banner and WhatsApp invite. The banner's two lines and the link are the owner's own
 * words of 2027-01-01. The invite's heading, text and button are written for the package. Draft until
 * the owner approves the pictures.
 */
export const communityContent: CommunityContent = {
  status: "draft",
  heading: "Bharat SaSarjan",
  tagline: "Together, let us solve the unsolved problems",
  invite: {
    heading: "Bharat SaSarjan WhatsApp Community",
    text: "Bring an idea, a skill or a problem to solve.",
    action: "Join now",
    href: "https://chat.whatsapp.com/E1W9TrI0Doq5FlcRXYixmH?s=cl&p=a&iam=2",
  },
};
