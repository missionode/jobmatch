JobMatch — Mini Web App for Job Seekers & Recruiters

What it does
- Job Seekers create a profile and get a Profile ID to edit later.
- Recruiters see nearby candidates by default, with filters (skills, experience, CTC, availability).
- Candidate phones are masked until a recruiter clicks Request contact; upon reveal, recruiter must set a status: Placed, Available, or Wrong contact.

Run
Open index.html in a browser. Everything is local-first (uses localStorage).

Pages
- index.html — Role selection and intro
- recruiter.html — Proximity results + filters + contact flow
- seeker.html — Apply and Edit with ID + verification (last 3 digits)
- preferences.html — Export/Import JSON, backup name
- help.html — How it works (from JSON)

Data model stored under localStorage key jm_candidates
{
  "id": "CAND-...",
  "name": "string",
  "phoneFull": "string",
  "phoneMasked": "string",
  "skills": ["string"],
  "experienceYears": 0,
  "expectedCTC": 0,
  "location": {"lat": 0, "lng": 0},
  "availability": true,
  "notes": "",
  "createdAt": 0,
  "updatedAt": 0,
  "statusHistory": [{"status":"Placed|Available|Wrong contact","ts":0}]
}

Visual & Branding Checklist
- Light background, sky/emerald accents, soft shadows, rounded cards, inline SVG logos tinted via currentColor.
- Grid layout, clear hierarchy, generous padding.
- Responsive from mobile to desktop.

Privacy
- Phone numbers are masked globally; reveal happens only inside a modal and requires setting a status.

Backup & Restore
Use Preferences → Export/Import to move data as JSON.
