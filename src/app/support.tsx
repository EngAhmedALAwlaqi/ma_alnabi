/** الدعم والتواصل: البريد وأسئلة شائعة (روابط المنهج والخصوصية والشروط في «رحلتي») */
import React from "react";
import { ContactCard, DocCard, DocHeading, DocHero, DocScreen, FaqItem } from "../components/DocKit";
import LEGAL from "../data/legal.json";

const D = LEGAL.support;

export default function SupportScreen() {
  return (
    <DocScreen title={D.title} subtitle={D.subtitle}>
      <DocHero icon="chatbubbles-outline" text={D.lead} />
      <ContactCard />

      <DocHeading title="أسئلة شائعة" />
      <DocCard>
        {D.faq.map((f, i) => (
          <FaqItem key={f.q} q={f.q} a={f.a} first={i === 0} />
        ))}
      </DocCard>
    </DocScreen>
  );
}
