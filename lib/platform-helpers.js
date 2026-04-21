export function stageColor(stage) {
  const map = {
    Lead: 'tag-blue',
    Offert: 'tag-amber',
    Bekräftad: 'tag-green',
    Förlorad: 'tag-red',
  };
  return map[stage] || 'tag-slate';
}

export function generateEventTags(values) {
  const tags = [values.event_format];
  if (values.guest_count >= 40 && values.guest_count <= 70) tags.push('50-personer');
  if (values.needs_apple_tv) tags.push('apple-tv');
  if (values.microphone_count > 0) tags.push('mikrofon');
  if (values.catering) tags.push(values.catering);
  return [...new Set(tags.filter(Boolean))];
}

export function generatePlaybook(values) {
  const steps = [];
  if (values.screen_count > 0) {
    steps.push(`Förbered ${values.screen_count} skärm${values.screen_count > 1 ? 'ar' : ''} och testa bild i rätt input.`);
  }
  if (values.needs_apple_tv) {
    steps.push('Starta Apple TV, testa AirPlay och säkra att rätt nätverk används.');
  }
  if (values.microphone_count > 0) {
    steps.push(`Ladda och soundchecka ${values.microphone_count} mikrofon${values.microphone_count > 1 ? 'er' : ''}.`);
  }
  if (values.guest_count) {
    steps.push(`Möblera för ${values.guest_count} personer med fria gångstråk och tydlig sikt.`);
  }
  if (values.catering === 'buffet') {
    steps.push('Bygg buffetflöde med separat vattenstation och tydlig avdukning.');
  }
  if (values.catering === 'serverad') {
    steps.push('Synka serveringsordning, placering och avdukningsflöde med kök och FOH.');
  }
  steps.push('Lägg bemanning, kontrollera ansvar och skicka tydlig handover till nästa skift.');
  return steps;
}

export function downloadIcs(event) {
  const formatDate = (value) => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const content = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bacchi Syre//Platform V3//SV',
    'BEGIN:VEVENT',
    `UID:${event.id}@bacchi-syre`,
    `DTSTAMP:${formatDate(new Date())}`,
    `DTSTART:${formatDate(event.start_at)}`,
    `DTEND:${formatDate(event.end_at)}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${(event.playbook || []).join('\\n')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.title.replace(/\s+/g, '-').toLowerCase()}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

export function openGoogleCalendar(event) {
  const start = new Date(event.start_at).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const end = new Date(event.end_at).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${start}/${end}`,
    details: (event.playbook || []).join('\n'),
  });
  window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, '_blank');
}
