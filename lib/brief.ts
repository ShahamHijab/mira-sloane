/** Shared by the popup (preview) and the server (the email that is sent). */
export type Brief = {
  name: string;
  email: string;
  need: string;
  timing: string;
  note: string;
};

export const limits = { name: 80, email: 254, note: 2000 };

export function composeBrief(brief: Brief, to: string) {
  const name = brief.name.trim();
  const note = brief.note.trim();
  return {
    subject: `${brief.need} enquiry${name ? ` from ${name}` : ""}`,
    message: [
      `Hi ${to},`,
      "",
      `I would like to talk about: ${brief.need.toLowerCase()}.`,
      `Timing: ${brief.timing.toLowerCase()}.`,
      ...(note ? ["", note] : []),
      "",
      name || "[your name]",
      ...(brief.email.trim() ? [brief.email.trim()] : []),
    ].join("\n"),
  };
}
