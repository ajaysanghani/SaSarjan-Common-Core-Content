import Link from "next/link";
import { SharedFooter } from "@sasarjan/web-core";
import { site } from "../../site.config";

// The reader is already on /ecosystem, so the condensed footer leaves out the link to it.
export default function EcosystemLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main>{children}</main>
      <SharedFooter site={site} variant="lean" linkComponent={Link} condensed />
    </>
  );
}
