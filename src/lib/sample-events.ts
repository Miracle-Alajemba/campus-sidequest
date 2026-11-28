import type { ExtractedEvent } from "./types";

export const DEFAULT_SAMPLE_EVENTS_URL = "https://calendar.mit.edu/";

export const QUICK_PICK_URLS = [
  { label: "MIT Calendar", url: "https://calendar.mit.edu/" },
  { label: "Stanford Events", url: "https://events.stanford.edu/" },
  { label: "UC Berkeley Events", url: "https://events.berkeley.edu/" },
];

export function getSampleFallbackEvents(requestedUrl: string): ExtractedEvent[] {
  return [
    {
      title: "Late-Night Telescope Viewing on the Observatory Roof",
      date: "Thu, 8:30 PM – 10:30 PM",
      location: "Science Hall Roof Deck, North Wing",
      description:
        "Astronomy club opens the 14-inch Dobsonian telescope to all students. Hot cider provided while supplies last; cloudy-sky backup includes a planetarium projection.",
      sourceUrl: requestedUrl,
    },
    {
      title: "Zine-Making & Risograph Open Studio",
      date: "Fri, 3:00 PM – 5:30 PM",
      location: "Student Union Print Lab, Room 204",
      description:
        "Bring doodles, poetry, or campus hot takes and turn them into an 8-page folded mini-zine using two-color soy ink.",
      sourceUrl: requestedUrl,
    },
    {
      title: "Campus Botanical Garden Twilight Walk",
      date: "Sat, 5:15 PM – 6:30 PM",
      location: "Glasshouse Courtyard Gate",
      description:
        "A 45-minute guided stroll identifying night-blooming plants and hidden campus sculptures before dusk.",
      sourceUrl: requestedUrl,
    },
  ];
}
