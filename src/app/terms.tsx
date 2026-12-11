/** شروط الاستخدام (النص في src/data/legal.json، وهو نفسه المنشور في الموقع) */
import React from "react";
import { DocHero, DocScreen, DocSection } from "../components/DocKit";
import { POLICY_UPDATED } from "../constants/app";
import LEGAL from "../data/legal.json";

const D = LEGAL.terms;

export default function TermsScreen() {
  return (
    <DocScreen title={D.title} subtitle={D.subtitle}>
      <DocHero icon="document-text-outline" text={D.lead} meta={`آخر تحديث: ${POLICY_UPDATED}`} />
      {D.sections.map((s, i) => (
        <DocSection key={s.title} index={i + 1} title={s.title} paragraphs={s.paragraphs} bullets={"bullets" in s ? s.bullets : undefined} />
      ))}
    </DocScreen>
  );
}
