// The API only stores a short description, so this adds general guidance for each kind of event.
// It is typical advice, not a promise from a particular organiser, and the page says so.
const guides = {
  Cinema: {
    intro: 'A big-screen night with the sound turned up. Settle in before the lights drop.',
    expect: ['A short welcome or trailers before the feature', 'Phones on silent once the film starts', 'Snacks sold at most venues'],
    arrive: '20 minutes before',
    length: '2 to 3 hours',
    age: 'Follows the film’s rating',
  },
  Concerts: {
    intro: 'Live music with the crowd singing along. Come early to find your seat without rushing.',
    expect: ['A warm-up before the main set is common', 'Loud sound near the stage, so bring earplugs if you need them', 'Security checks at the entrance'],
    arrive: '45 to 60 minutes before',
    length: '2 to 3 hours',
    age: 'All ages, under 12s with an adult',
  },
  Sports: {
    intro: 'Match day energy from the first whistle. Wear your colours.',
    expect: ['Bag checks at the gates', 'Queues build up close to kick-off', 'Flares and glass bottles are normally not allowed'],
    arrive: '60 minutes before',
    length: 'About 2 hours',
    age: 'All ages, children with an adult',
  },
  Theatre: {
    intro: 'A live performance a few metres from your seat. Quiet in the house makes it better.',
    expect: ['Latecomers may wait for a suitable break', 'Longer shows usually have an interval', 'No photos or recording during the show'],
    arrive: '30 minutes before',
    length: '1.5 to 2.5 hours',
    age: 'Best for ages 8 and up',
  },
  Conferences: {
    intro: 'Talks, ideas and people worth meeting. Plan which sessions you want to catch.',
    expect: ['Registration at the door with your QR ticket', 'Breaks between sessions for networking', 'A notebook or laptop is useful'],
    arrive: '30 minutes before',
    length: 'Half to a full day',
    age: 'Mostly adults and students',
  },
  Festivals: {
    intro: 'Several acts, food and a long day out. Pace yourself.',
    expect: ['Several performances across the day', 'Food and drink stands on site', 'Comfortable shoes and sun cover help'],
    arrive: 'Any time after doors open',
    length: 'Several hours',
    age: 'Family friendly in the daytime',
  },
  Workshops: {
    intro: 'Hands-on and small by design, so everyone gets time with the instructor.',
    expect: ['A short demonstration, then you try it yourself', 'Basic materials are usually provided', 'Clothes you do not mind getting marked'],
    arrive: '15 minutes before',
    length: '2 to 3 hours',
    age: 'Usually 12 and up',
  },
  Exhibitions: {
    intro: 'Go at your own pace and linger where something catches you.',
    expect: ['Timed entry on busy days', 'Flash photography is often not allowed', 'Guided tours at some venues'],
    arrive: 'At your ticket time',
    length: '1 to 2 hours',
    age: 'All ages',
  },
}

const fallback = {
  intro: 'Pick your seat, bring your QR ticket and enjoy the night.',
  expect: ['A ticket check at the entrance', 'Seats are the ones printed on your ticket'],
  arrive: '30 minutes before',
  length: 'Ask the organiser',
  age: 'Ask the organiser',
}

export function eventGuide(category) {
  return guides[category] ?? fallback
}
