/**
 * المصادر والمنهج: من أين نأخذ المحتوى وكيف نتحقق منه.
 * النص في src/data/legal.json (يُستخدم نفسه في موقع الصفحات العامة).
 */
import React from "react";
import { BookCard, DocCard, DocClosing, DocHeading, DocHero, DocScreen, Principle } from "../components/DocKit";
import LEGAL from "../data/legal.json";

const D = LEGAL.sources;

export default function SourcesScreen() {
  return (
    <DocScreen title={D.title} subtitle={D.subtitle}>
      <DocHero icon="library-outline" text={D.lead} />

      <DocHeading title="منهجنا" subtitle="ستة مبادئ نلتزم بها في كل نص" />
      {D.principles.map((p) => (
        <Principle key={p.title} icon={p.icon} title={p.title} text={p.text} />
      ))}

      {D.groups.map((g) => (
        <React.Fragment key={g.title}>
          <DocHeading title={g.title} />
          <DocCard>
            {g.books.map((b, i) => (
              <BookCard key={b.name} {...b} last={i === g.books.length - 1} />
            ))}
          </DocCard>
        </React.Fragment>
      ))}

      <DocClosing text={D.closing} />
    </DocScreen>
  );
}
