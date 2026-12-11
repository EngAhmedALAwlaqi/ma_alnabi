/** سياسة الخصوصية (النص في src/data/legal.json، وهو نفسه المنشور في الموقع) */
import React from "react";
import { ContactCard, DocHero, DocScreen, DocSection, Highlights } from "../components/DocKit";
import { POLICY_UPDATED } from "../constants/app";
import LEGAL from "../data/legal.json";

const D = LEGAL.privacy;

export default function PrivacyScreen() {
  return (
    <DocScreen title={D.title} subtitle={D.subtitle}>
      <DocHero icon="lock-closed-outline" text={D.lead} meta={`آخر تحديث: ${POLICY_UPDATED}`} />
      <Highlights items={D.highlights} />
      {D.sections.map((s, i) => (
        <DocSection key={s.title} index={i + 1} title={s.title} paragraphs={s.paragraphs} bullets={s.bullets} />
      ))}
      <ContactCard subject="سؤال عن الخصوصية" />
    </DocScreen>
  );
}
