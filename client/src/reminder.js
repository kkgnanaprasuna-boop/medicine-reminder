export const localDate = (d) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD

// Due Now lasts 30 minutes from the medicine time; after that it is Missed.
export function labelFor(med, now) {
  if (med.status === 'Taken') return 'Taken';
  const due = new Date(`${med.date.slice(0, 10)}T${med.time}`);
  if (now < due) return 'Upcoming';
  return now - due < 30 * 60 * 1000 ? 'Due Now' : 'Missed';
}
