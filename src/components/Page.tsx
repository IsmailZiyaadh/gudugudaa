import Link from "next/link";
import type { ReactNode } from "react";
import { crumbsLd, guides, pageLd, type Crumb } from "@/lib/site";
import { Foot } from "./Foot";
import { Ld } from "./Ld";

/**
 * Every page but the front one: a red head with the pipe, whatever the page
 * has to say, the few rules that matter, and the same footer.
 */
export function Page({ path, name, description, trail = [], title, lead, actions, kicker, ld = [], rules = true, children }: {
  path: string; name: string; description: string;
  /** Pages between the front page and this one. */
  trail?: Crumb[];
  title: ReactNode; lead: ReactNode; actions?: ReactNode; kicker?: ReactNode; ld?: object[]; rules?: boolean; children: ReactNode;
}) {
  const crumbs = [{ name: "Sheesha in the Maldives", href: "/" }, ...trail, { name, href: path }];
  return (
    <>
      <Ld data={[pageLd(path, name, description), crumbsLd(crumbs), ...ld]} />
      <header className="top">
        <Link className="mark" href="/">Gudugudaa</Link>
        <nav aria-label="Main">
          {guides.map((g) => <Link key={g.href} href={g.href}>{g.name.replace("Sheesha p", "P").replace("Sheesha f", "F")}</Link>)}
        </nav>
      </header>
      <main id="top">
        <div className="page-head on-red">
          <nav className="crumbs" aria-label="Where you are">
            <ol>
              {crumbs.slice(0, -1).map((c) => <li key={c.href}><Link href={c.href}>{c.name}</Link></li>)}
              <li aria-current="page">{name}</li>
            </ol>
          </nav>
          <h1>{title}</h1>
          {kicker && <p className="page-kicker">{kicker}</p>}
          <p className="lead">{lead}</p>
          {actions && <div className="actions">{actions}</div>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="page-pipe" src="/items/pipe.webp" alt="" width={656} height={1276} />
        </div>
        {children}
        <section className="page-rules on-red">
          {rules && (
            <>
              <h2>Before you go</h2>
              <ul>
                <li><strong>21 and over</strong>You must also be born before 1 January 2007. The same goes for tourists, so carry ID.</li>
                <li><strong>Only where it is allowed</strong>Smoking is for areas set aside for it, such as a roof, a terrace or a separate lounge.</li>
                <li><strong>Not a light smoke</strong>Water cools the smoke but does not clean it. It harms you much as cigarettes do.</li>
              </ul>
              <p><Link href="/sheesha-rules">Read the rules in full</Link></p>
            </>
          )}
        </section>
      </main>
      <Foot />
    </>
  );
}
