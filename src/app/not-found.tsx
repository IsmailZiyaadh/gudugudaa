import type { Metadata } from "next";
import Link from "next/link";
import { Smoke } from "@/components/Smoke";
import { venues } from "@/lib/venues";

export const metadata: Metadata = { title: "Gone up in smoke: Gudugudaa", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <header className="top">
        <Link className="mark" href="/">Gudugudaa</Link>
      </header>
      <main className="lost on-black">
        <div className="lost-words">
          <p className="lost-num" data-smoke="404"><span>404</span></p>
          <h1>This page went up in smoke</h1>
          <p className="lead">Somebody smoked it down to the ash. The {venues.length}&nbsp;places are all still here, though.</p>
          <div className="lost-go">
            <Link className="btn" href="/#places">Find a place</Link>
            <Link className="btn quiet" href="/">Back to the start</Link>
          </div>
          <p className="small lost-hint">Go on, blow the 404 away.</p>
        </div>
        <div className="lost-pipe" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/items/pipe.webp" alt="" width={656} height={1276} fetchPriority="high" />
        </div>
        <Smoke />
      </main>
    </>
  );
}
