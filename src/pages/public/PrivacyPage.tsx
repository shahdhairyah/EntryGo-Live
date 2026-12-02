export function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 py-8 text-sm leading-relaxed text-slate-300">
      <h1 className="font-display text-3xl font-bold text-white">Privacy Policy</h1>
      <p>
        EntryGo stores only the event details, attendee names, optional contact details provided by
        the organiser, and gate scan timestamps required to operate event admission.
      </p>
      <p>
        Public attendee pass links (<code>/p/#TOKEN</code>) never expose email addresses or phone
        numbers. Deleting an event permanently removes all associated passes and scan records.
      </p>
      <p>
        For privacy inquiries, contact{" "}
        <a href="mailto:entrygo@shahdhairyah.in" className="text-sky-400 underline">
          entrygo@shahdhairyah.in
        </a>
        .
      </p>
    </article>
  );
}
