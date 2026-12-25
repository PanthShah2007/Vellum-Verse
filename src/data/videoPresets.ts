export type ParticleKind = 'gold' | 'marigold' | 'rose' | 'stars' | 'snow' | 'sakura' | 'lanterns';

export type VideoCategory =
  | 'All'
  | 'Bride & Groom'
  | 'World Destinations'
  | 'Indian Weddings'
  | 'Nature & Seasons'
  | 'Parties & Milestones'
  | 'Festivals & Notes';

export const VIDEO_CATEGORIES: VideoCategory[] = [
  'All',
  'Bride & Groom',
  'World Destinations',
  'Indian Weddings',
  'Nature & Seasons',
  'Parties & Milestones',
  'Festivals & Notes',
];

export interface VideoScene {
  id: string;
  label: string;
  backgroundId: string;
  eyebrow: string;
  headline: string;
  body: string;
  detail: string;
  particle: ParticleKind;
}

export interface VideoPreset {
  id: string;
  name: string;
  category: Exclude<VideoCategory, 'All'>;
  subtitle: string;
  description: string;
  scenes: VideoScene[];
}

export const VIDEO_PRESETS: VideoPreset[] = [
  // ================= BRIDE & GROOM (6) =================
  {
    id: 'taj-mahal-couple-film',
    name: 'Taj Mahal Royal Couple',
    category: 'Bride & Groom',
    subtitle: 'Couple · 4 Scenes',
    description: 'Indian bride & groom at Taj Mahal sunrise, palace mandap & lake diyas.',
    scenes: [
      { id: 't1', label: 'Opening', backgroundId: 'taj-mahal-couple', eyebrow: 'Shubh Vivah · Save the Date', headline: 'Aarav & Diya', body: 'Where marble reflections meet golden dawn, two hearts begin forever.', detail: '14 November 2026 · Agra', particle: 'gold' },
      { id: 't2', label: 'Mandap', backgroundId: 'royal-mandap-couple', eyebrow: 'Garland Exchange', headline: 'Jaimala & Vows', body: 'Join us beneath carved sandstone arches draped in roses and marigolds.', detail: '15 November · 6:00 PM', particle: 'marigold' },
      { id: 't3', label: 'Lake Night', backgroundId: 'udaipur-lake', eyebrow: 'Reception Gala', headline: 'Diyas on the Water', body: 'An evening of folk music, candlelight, and royal dining by the lake.', detail: '16 November · 7:30 PM', particle: 'lanterns' },
      { id: 't4', label: 'RSVP', backgroundId: 'taj-evening', eyebrow: 'Kindly Respond', headline: 'Celebrate With Us', body: 'Your presence and blessings mean the world to our families.', detail: 'RSVP by 20 October', particle: 'gold' },
    ],
  },
  {
    id: 'royal-mandap-vows',
    name: 'Royal Palace Mandap Couple',
    category: 'Bride & Groom',
    subtitle: 'Couple · 4 Scenes',
    description: 'Bride & groom in crimson & ivory beneath hanging brass bells and chandeliers.',
    scenes: [
      { id: 'rm1', label: 'Save Date', backgroundId: 'royal-mandap-couple', eyebrow: 'With Family Blessings', headline: 'Rohan & Meera', body: 'Our families warmly invite you to witness the sacred union of our hearts.', detail: '22 November 2026 · Jaipur', particle: 'marigold' },
      { id: 'rm2', label: 'Haldi', backgroundId: 'marigold-saffron', eyebrow: 'Morning Ritual', headline: 'Haldi & Pithi', body: 'Sunlit courtyards, turmeric blessings, and joyful folk songs.', detail: '21 November · 10:00 AM', particle: 'marigold' },
      { id: 'rm3', label: 'Sangeet', backgroundId: 'peacock-teal', eyebrow: 'Evening Gala', headline: 'Garba & Sangeet', body: 'Dance beneath hanging lanterns in a dazzling evening of celebration.', detail: '21 November · 7:30 PM', particle: 'gold' },
      { id: 'rm4', label: 'Reception', backgroundId: 'royal-maroon-gold', eyebrow: 'A Royal Feast', headline: 'Bless the Newlyweds', body: 'We cannot wait to welcome you with warmth, sweets, and music.', detail: 'RSVP by 1 November', particle: 'gold' },
    ],
  },
  {
    id: 'santorini-couple-film',
    name: 'Santorini Caldera Couple',
    category: 'Bride & Groom',
    subtitle: 'Couple · 3 Scenes',
    description: 'Bride & groom framed by bougainvillea arches above the Aegean Sea.',
    scenes: [
      { id: 'sc1', label: 'Save Date', backgroundId: 'santorini-couple', eyebrow: 'Greek Island Wedding', headline: 'Elena & Marco', body: 'Whitewashed cliffs, deep azure waves, and a sunset promise for life.', detail: '11 June 2027 · Santorini', particle: 'rose' },
      { id: 'sc2', label: 'Lagoon', backgroundId: 'maldives-overwater', eyebrow: 'Welcome Cocktails', headline: 'By the Shimmering Sea', body: 'Sip chilled spritzes and celebrate beneath coral twilight skies.', detail: '10 June · 5:30 PM', particle: 'gold' },
      { id: 'sc3', label: 'Reception', backgroundId: 'amalfi-terrace', eyebrow: 'Dinner Under Lights', headline: 'Aegean Twilight Feast', body: 'Please confirm your seats for our unforgettable coastal weekend.', detail: 'RSVP by 15 April', particle: 'stars' },
    ],
  },
  {
    id: 'paris-eiffel-couple',
    name: 'Paris Eiffel Twilight Couple',
    category: 'Bride & Groom',
    subtitle: 'Couple · 3 Scenes',
    description: 'Romantic bride & groom balcony portrait facing the glowing Eiffel Tower.',
    scenes: [
      { id: 'pc1', label: 'Proposal', backgroundId: 'paris-couple', eyebrow: 'Un Jour d’Amour', headline: 'Claire & Lucas', body: 'Beneath soft pink Parisian skies, we invite you to celebrate our marriage.', detail: '18 September 2027 · Paris', particle: 'gold' },
      { id: 'pc2', label: 'Canal', backgroundId: 'venice-canal', eyebrow: 'Cocktail Hour', headline: 'Champagne & Violins', body: 'Raise a glass with us as twilight lights awaken across the skyline.', detail: '6:30 PM · Terrace Lounge', particle: 'rose' },
      { id: 'pc3', label: 'RSVP', backgroundId: 'paris-couple', eyebrow: 'Black Tie Optional', headline: 'À Bientôt', body: 'Formal reply requested to join our romantic evening banquet.', detail: 'RSVP by 1 August', particle: 'stars' },
    ],
  },
  {
    id: 'banff-rockies-couple',
    name: 'Banff Moraine Lake Couple',
    category: 'Bride & Groom',
    subtitle: 'Couple · 3 Scenes',
    description: 'Bride & groom beside emerald glacier water and snow-capped Canadian Rockies.',
    scenes: [
      { id: 'bc1', label: 'Vows', backgroundId: 'banff-lake-couple', eyebrow: 'Mountain Elopement', headline: 'Hannah & Owen', body: 'Mirror lakes, towering peaks, and quiet promises shared with loved ones.', detail: '24 July 2027 · Banff Park', particle: 'snow' },
      { id: 'bc2', label: 'Forest', backgroundId: 'enchanted-forest', eyebrow: 'Woodland Dinner', headline: 'Under the Pines', body: 'Warm timber tables, glowing lanterns, and seasonal mountain fare.', detail: '6:00 PM · Alpine Lodge', particle: 'gold' },
      { id: 'bc3', label: 'Twilight', backgroundId: 'twilight-snow', eyebrow: 'Join Us', headline: 'Forever Begins Here', body: 'Kindly share your RSVP so we can prepare a cozy mountain stay.', detail: 'RSVP by 1 June', particle: 'snow' },
    ],
  },
  {
    id: 'sahara-starlight-couple',
    name: 'Sahara Starlight Couple',
    category: 'Bride & Groom',
    subtitle: 'Couple · 3 Scenes',
    description: 'Couple in a lantern-lit desert pavilion beneath the Milky Way galaxy.',
    scenes: [
      { id: 'sh1', label: 'Desert', backgroundId: 'sahara-starlight', eyebrow: 'Written in the Stars', headline: 'Amira & Farhan', body: 'Across sweeping golden dunes under a thousand glowing constellations.', detail: '19 December 2026 · Merzouga', particle: 'stars' },
      { id: 'sh2', label: 'Lanterns', backgroundId: 'sahara-amber', eyebrow: 'Desert Feast', headline: 'Brass Lanterns & Song', body: 'Velvet cushions, oud melodies, and midnight tea by the campfire.', detail: '7:00 PM · Oasis Pavilion', particle: 'lanterns' },
      { id: 'sh3', label: 'RSVP', backgroundId: 'northern-lights', eyebrow: 'Save the Date', headline: 'A Night of Wonder', body: 'Confirm your presence for a weekend beneath endless night skies.', detail: 'RSVP by 1 November', particle: 'gold' },
    ],
  },

  // ================= WORLD DESTINATIONS (8) =================
  {
    id: 'destination-scenery-wedding',
    name: 'World Wonders Grand Film',
    category: 'World Destinations',
    subtitle: 'Global · 5 Scenes',
    description: 'Waterfall mandap, Aurora, Swiss Alps, sunset beach & Udaipur Lake Palace.',
    scenes: [
      { id: 'd1', label: 'Waterfall', backgroundId: 'waterfall-mandap', eyebrow: 'Destination Wedding', headline: 'Aarav & Diya', body: 'Surrounded by cascading falls and sunlit mist, we invite you to witness our vows.', detail: '14 November 2026 · Waterfall Mandap', particle: 'gold' },
      { id: 'd2', label: 'Aurora', backgroundId: 'northern-lights', eyebrow: 'Under the Northern Lights', headline: 'Written in the Sky', body: 'Celebrate our welcome evening beneath shimmering arctic ribbons.', detail: '15 November · 8:00 PM', particle: 'stars' },
      { id: 'd3', label: 'Alps Snow', backgroundId: 'snow-alps', eyebrow: 'Alpine Vow Renewal', headline: 'Pure & Timeless', body: 'Crisp mountain air, drifting snowflakes, and heartfelt promises.', detail: '16 November · 11:00 AM', particle: 'snow' },
      { id: 'd4', label: 'Beach', backgroundId: 'sunset-beach', eyebrow: 'Golden Hour Shores', headline: 'Sunset Reception', body: 'Barefoot toasts, warm ocean breeze, and candlelit tables by the tide.', detail: '16 November · 5:30 PM', particle: 'rose' },
      { id: 'd5', label: 'Lake Palace', backgroundId: 'udaipur-lake', eyebrow: 'Grand Finale', headline: 'Diyas on the Water', body: 'Join us across shimmering reflections for music and celebration.', detail: 'RSVP by 20 October', particle: 'lanterns' },
    ],
  },
  {
    id: 'kyoto-sakura-film',
    name: 'Kyoto Cherry Blossoms',
    category: 'World Destinations',
    subtitle: 'Japan · 3 Scenes',
    description: 'Vermilion garden bridge, drifting sakura petals & distant Mount Fuji dawn.',
    scenes: [
      { id: 'ky1', label: 'Spring', backgroundId: 'kyoto-sakura', eyebrow: 'Sakura Season Wedding', headline: 'Haruka & Ren', body: 'Beneath soft pink canopies and mist-kissed Mount Fuji, we begin anew.', detail: '4 April 2027 · Kyoto', particle: 'sakura' },
      { id: 'ky2', label: 'Sake', backgroundId: 'sakura-twilight', eyebrow: 'San-San-Kudo', headline: 'Harmony & Devotion', body: 'Join us for the sacred tea ritual and seasonal kaiseki dinner.', detail: '5:30 PM · Garden Pavilion', particle: 'sakura' },
      { id: 'ky3', label: 'Lanterns', backgroundId: 'udaipur-lake', eyebrow: 'Kindly RSVP', headline: 'Lantern Reflection', body: 'Share in our quiet gratitude beneath glowing evening lanterns.', detail: 'RSVP by 1 March', particle: 'lanterns' },
    ],
  },
  {
    id: 'maldives-lagoon-film',
    name: 'Maldives Overwater Vows',
    category: 'World Destinations',
    subtitle: 'Maldives · 3 Scenes',
    description: 'Crystal turquoise ocean pier with drifting white silk drapes at sunset.',
    scenes: [
      { id: 'mv1', label: 'Lagoon', backgroundId: 'maldives-overwater', eyebrow: 'Island Escape', headline: 'Sonia & Arjun', body: 'Waves whisper promises as we say I do above turquoise waters.', detail: '12 February 2027 · Maldives', particle: 'gold' },
      { id: 'mv2', label: 'Sunset', backgroundId: 'maldives-golden', eyebrow: 'Beachfront Gala', headline: 'Coral Horizon Toast', body: 'Chilled champagne, acoustic guitar, and warm ocean twilight.', detail: '5:45 PM · Coral Pier', particle: 'rose' },
      { id: 'mv3', label: 'Shore', backgroundId: 'sunset-beach', eyebrow: 'Save the Date', headline: 'Barefoot Forever', body: 'Pack linen and sunlit smiles for three unforgettable island days.', detail: 'RSVP by 15 December', particle: 'gold' },
    ],
  },
  {
    id: 'cappadocia-balloons-film',
    name: 'Cappadocia Sunrise Balloons',
    category: 'World Destinations',
    subtitle: 'Turkey · 3 Scenes',
    description: 'Pastel hot air balloons lifting over fairy chimneys in golden dawn.',
    scenes: [
      { id: 'cp1', label: 'Sunrise', backgroundId: 'cappadocia-balloons', eyebrow: 'Love Takes Flight', headline: 'Zara & Emre', body: 'Watch a hundred glowing balloons drift overhead as we start our journey.', detail: '15 May 2027 · Cappadocia', particle: 'gold' },
      { id: 'cp2', label: 'Dawn', backgroundId: 'cappadocia-rose', eyebrow: 'Terrace Breakfast', headline: 'Above the Valleys', body: 'Turkish tea, warm pastries, and laughter painted in morning rose.', detail: '6:30 AM · Cliffside Deck', particle: 'rose' },
      { id: 'cp3', label: 'Night', backgroundId: 'sahara-starlight', eyebrow: 'Starry Gala', headline: 'Under Warm Skies', body: 'Join us for lanterns, dancing, and memories soaring high.', detail: 'RSVP by 1 April', particle: 'lanterns' },
    ],
  },
  {
    id: 'amalfi-coast-film',
    name: 'Amalfi Lemon Terrace',
    category: 'World Destinations',
    subtitle: 'Italy · 3 Scenes',
    description: 'Cliffside lemon pergola draped with Edison lights above the Italian coast.',
    scenes: [
      { id: 'am1', label: 'Terrace', backgroundId: 'amalfi-terrace', eyebrow: 'La Dolce Vita', headline: 'Sofia & Matteo', body: 'Gather beneath fragrant lemon vines overlooking the shimmering sea.', detail: '20 June 2027 · Positano', particle: 'gold' },
      { id: 'am2', label: 'Venice', backgroundId: 'venice-canal', eyebrow: 'Aperitivo Hour', headline: 'Twilight Spritz & Song', body: 'Golden reflections and long tables dressed in crisp ivory linen.', detail: '6:00 PM · Villa Belvedere', particle: 'rose' },
      { id: 'am3', label: 'RSVP', backgroundId: 'golden-lagoon', eyebrow: 'Kindly Reply', headline: 'Ci Vediamo Lì', body: 'Formal invitation & coastal travel notes to follow shortly.', detail: 'RSVP by 1 May', particle: 'gold' },
    ],
  },
  {
    id: 'venice-gondola-film',
    name: 'Venice Grand Canal Dusk',
    category: 'World Destinations',
    subtitle: 'Italy · 3 Scenes',
    description: 'Gondolas drifting through emerald canal waters beneath pastel dusk skies.',
    scenes: [
      { id: 'vn1', label: 'Canal', backgroundId: 'venice-canal', eyebrow: 'Una Serata Magica', headline: 'Aria & Julian', body: 'Historic arched palazzos and amber lamps witness our celebration.', detail: '2 October 2027 · Venice', particle: 'gold' },
      { id: 'vn2', label: 'Banquet', backgroundId: 'amalfi-terrace', eyebrow: 'Candlelit Feast', headline: 'Wine, Violin & Joy', body: 'Five curated Italian courses paired with timeless canal views.', detail: '7:30 PM · Palazzo Courtyard', particle: 'stars' },
      { id: 'vn3', label: 'RSVP', backgroundId: 'royal-evening', eyebrow: 'Evening Attire', headline: 'Forever in Venice', body: 'Please confirm attendance for our romantic autumn weekend.', detail: 'RSVP by 15 August', particle: 'gold' },
    ],
  },
  {
    id: 'bali-rice-terraces-film',
    name: 'Bali Emerald Terraces',
    category: 'World Destinations',
    subtitle: 'Indonesia · 3 Scenes',
    description: 'Carved temple archway, frangipani blossoms & misty golden volcano dawn.',
    scenes: [
      { id: 'bl1', label: 'Valley', backgroundId: 'bali-terraces', eyebrow: 'Tropical Union', headline: 'Isha & Devansh', body: 'Frangipani blooms and golden dawn welcome you to Ubud highlands.', detail: '7 August 2027 · Bali', particle: 'gold' },
      { id: 'bl2', label: 'Waterfall', backgroundId: 'waterfall-mandap', eyebrow: 'Sacred Vows', headline: 'Waterfall Sanctuary', body: 'Cascading waters and sacred floral offerings bless our promises.', detail: '4:00 PM · Jungle Pavilion', particle: 'marigold' },
      { id: 'bl3', label: 'Evening', backgroundId: 'bali-misty-emerald', eyebrow: 'Celebration Dinner', headline: 'Lanterns in the Mist', body: 'Join us beneath the palms for acoustic music and island fare.', detail: 'RSVP by 1 June', particle: 'lanterns' },
    ],
  },
  {
    id: 'swiss-alps-winter-film',
    name: 'Swiss Alps Snow Cinema',
    category: 'World Destinations',
    subtitle: 'Switzerland · 3 Scenes',
    description: 'Snow-capped alpine chapel with falling snowflakes and blue-hour glow.',
    scenes: [
      { id: 'sa1', label: 'Chapel', backgroundId: 'snow-alps', eyebrow: 'Winter Wonderland', headline: 'Ananya & Kabir', body: 'Pure white alpine peaks and gentle snow set the stage for forever.', detail: '9 January 2027 · Zermatt', particle: 'snow' },
      { id: 'sa2', label: 'Blue Hour', backgroundId: 'twilight-snow', eyebrow: 'Candlelit Chalet', headline: 'Warmth by the Fire', body: 'Mulled spice, acoustic strings, and cozy dinner after vows.', detail: '6:00 PM · Alpine Lodge', particle: 'snow' },
      { id: 'sa3', label: 'Aurora', backgroundId: 'northern-lights', eyebrow: 'Midnight Sky', headline: 'Under Crisp Stars', body: 'Celebrate into the night surrounded by frost and warm laughter.', detail: 'RSVP by 1 December', particle: 'stars' },
    ],
  },

  // ================= INDIAN WEDDINGS (6) =================
  {
    id: 'royal-indian-wedding',
    name: 'Royal Palace Wedding Film',
    category: 'Indian Weddings',
    subtitle: 'Suite · 4 Scenes',
    description: 'Save the Date, Haldi, Garba & Sangeet, and Royal Wedding ceremony.',
    scenes: [
      { id: 's1', label: 'Save Date', backgroundId: 'royal-maroon-gold', eyebrow: 'Shubh Vivah · Save the Date', headline: 'Aarav & Diya', body: 'With the blessings of our families, we joyfully invite you to our wedding.', detail: '14–16 November 2026 · Udaipur', particle: 'gold' },
      { id: 's2', label: 'Haldi', backgroundId: 'marigold-saffron', eyebrow: 'Day One · Morning Sun', headline: 'Haldi & Pithi', body: 'Come dressed in hues of marigold for turmeric blessings and laughter.', detail: '14 November · 10:00 AM', particle: 'marigold' },
      { id: 's3', label: 'Sangeet', backgroundId: 'peacock-teal', eyebrow: 'Day One · Evening', headline: 'Garba & Sangeet', body: 'Join us beneath hanging lanterns for Raas-Garba, music, and dining.', detail: '14 November · 7:30 PM', particle: 'gold' },
      { id: 's4', label: 'Wedding', backgroundId: 'sapphire-celestial', eyebrow: 'The Sacred Union', headline: 'Vows & Gala Reception', body: 'Witness our sacred pheras followed by candlelit celebration.', detail: '15 November · 6:00 PM', particle: 'stars' },
    ],
  },
  {
    id: 'udaipur-lake-vivah',
    name: 'Udaipur Lake Palace Vivah',
    category: 'Indian Weddings',
    subtitle: 'Rajasthan · 3 Scenes',
    description: 'Floating lake diyas, palace arches & golden heritage procession.',
    scenes: [
      { id: 'ul1', label: 'Palace', backgroundId: 'udaipur-lake', eyebrow: 'Lakefront Royal Wedding', headline: 'Kavya & Siddharth', body: 'Step into timeless Mewar splendour across shimmering waters.', detail: '6 December 2026 · Udaipur', particle: 'lanterns' },
      { id: 'ul2', label: 'Couple', backgroundId: 'royal-mandap-couple', eyebrow: 'Jaimala & Pheras', headline: 'Sacred Mandap Vows', body: 'Marigold garlands and royal shehnai welcome our union.', detail: '5:30 PM · Courtyard Arch', particle: 'marigold' },
      { id: 'ul3', label: 'Night', backgroundId: 'midnight-palace', eyebrow: 'Gala Reception', headline: 'Diyas & Folk Song', body: 'Join us under starry skies for music and celebratory feasting.', detail: 'RSVP by 10 November', particle: 'gold' },
    ],
  },
  {
    id: 'gujarati-garba-film',
    name: 'Gujarati Garba & Dandiya',
    category: 'Indian Weddings',
    subtitle: 'Gujarat · 3 Scenes',
    description: 'Vibrant teal peacock motif, amber lantern glow & marigold petals.',
    scenes: [
      { id: 'gg1', label: 'Garba', backgroundId: 'peacock-teal', eyebrow: 'Raas-Garba Night', headline: 'Riya & Vivaan', body: 'Bring your festive spirit and twirl with us under glowing lanterns.', detail: 'Friday · 7:30 PM', particle: 'gold' },
      { id: 'gg2', label: 'Pithi', backgroundId: 'marigold-saffron', eyebrow: 'Morning Pithi', headline: 'Sunlit Blessings', body: 'Traditional songs, turmeric, and joyous family laughter.', detail: 'Saturday · 10:00 AM', particle: 'marigold' },
      { id: 'gg3', label: 'Vivah', backgroundId: 'taj-mahal-couple', eyebrow: 'Hast Melap', headline: 'Mangal Pheras', body: 'Bless our sacred union followed by a traditional Gujarati feast.', detail: 'Sunday · 11:00 AM', particle: 'rose' },
    ],
  },
  {
    id: 'waterfall-mandap-film',
    name: 'Waterfall Mandap Ceremony',
    category: 'Indian Weddings',
    subtitle: 'Nature · 3 Scenes',
    description: 'Cascading emerald waterfall mandap draped in marigolds and mist.',
    scenes: [
      { id: 'wm1', label: 'Falls', backgroundId: 'waterfall-mandap', eyebrow: 'Sacred Nature Union', headline: 'Tara & Vikram', body: 'Cascading falls frame our vows in timeless sunlit splendour.', detail: '2 January 2027', particle: 'gold' },
      { id: 'wm2', label: 'Monsoon', backgroundId: 'emerald-waterfall', eyebrow: 'Haldi by the Falls', headline: 'Misty Morning Ritual', body: 'Marigold petals drifting beside rushing emerald waters.', detail: '10:30 AM · River Lawn', particle: 'marigold' },
      { id: 'wm3', label: 'Dinner', backgroundId: 'forest-estate', eyebrow: 'Evening Feast', headline: 'Lanterns & Stars', body: 'Celebrate beneath deep emerald canopies and candlelight.', detail: 'RSVP by 10 December', particle: 'lanterns' },
    ],
  },
  {
    id: 'banarasi-nikah-film',
    name: 'Banarasi Velvet Nikah',
    category: 'Indian Weddings',
    subtitle: 'Heritage · 3 Scenes',
    description: 'Plum velvet filigree, moonlit sapphire skies & emerald palace dining.',
    scenes: [
      { id: 'bn1', label: 'Nikah', backgroundId: 'banarasi-plum', eyebrow: 'With Gratitude & Prayers', headline: 'Zara & Tariq', body: 'Our families warmly invite you to bless the sacred Nikah ceremony.', detail: '19 December 2026', particle: 'gold' },
      { id: 'bn2', label: 'Walima', backgroundId: 'emerald-gold', eyebrow: 'Grand Reception', headline: 'Walima Celebration', body: 'An evening of poetry, warm hospitality, and royal dining.', detail: '20 December · 7:00 PM', particle: 'lanterns' },
      { id: 'bn3', label: 'Duas', backgroundId: 'sapphire-celestial', eyebrow: 'Kindly Join Us', headline: 'Grace & Blessings', body: 'Your presence and heartfelt duas complete our joyous weekend.', detail: 'RSVP by 1 December', particle: 'stars' },
    ],
  },
  {
    id: 'south-indian-muhurtham',
    name: 'Kanjeevaram Muhurtham',
    category: 'Indian Weddings',
    subtitle: 'South India · 3 Scenes',
    description: 'Saffron marigold lamps, temple heritage & banana-leaf feast warmth.',
    scenes: [
      { id: 'si1', label: 'Dawn', backgroundId: 'marigold-saffron', eyebrow: 'Sacred Muhurtham', headline: 'Kavya & Arvind', body: 'Amid nadaswaram melodies and jasmine garlands, please bless our union.', detail: '6 December · 9:15 AM', particle: 'marigold' },
      { id: 'si2', label: 'Couple', backgroundId: 'royal-mandap-couple', eyebrow: 'Thaali Ceremony', headline: 'Three Sacred Knots', body: 'Witness our timeless vows surrounded by brass lamps and elders.', detail: 'Sri Padmanabha Hall', particle: 'gold' },
      { id: 'si3', label: 'Sadya', backgroundId: 'bali-terraces', eyebrow: 'Traditional Feast', headline: 'Joy & Prosperity', body: 'Stay for a grand banana-leaf feast celebrating our new beginning.', detail: '11:30 AM · Dining Hall', particle: 'rose' },
    ],
  },

  // ================= NATURE & SEASONS (5) =================
  {
    id: 'northern-lights-aurora',
    name: 'Northern Lights Aurora Film',
    category: 'Nature & Seasons',
    subtitle: 'Arctic · 3 Scenes',
    description: 'Dancing emerald & violet arctic lights over tranquil winter mountains.',
    scenes: [
      { id: 'nl1', label: 'Aurora', backgroundId: 'northern-lights', eyebrow: 'Under Arctic Skies', headline: 'Magical Winter Vows', body: 'Shimmering emerald ribbons dance overhead as we celebrate forever.', detail: '18 December 2026 · Tromsø', particle: 'stars' },
      { id: 'nl2', label: 'Violet', backgroundId: 'aurora-violet', eyebrow: 'Evening Toast', headline: 'Violet Sky Gala', body: 'Warm drinks, starlit music, and glowing northern memories.', detail: '8:30 PM · Glass Dome', particle: 'stars' },
      { id: 'nl3', label: 'Snow', backgroundId: 'twilight-snow', eyebrow: 'RSVP', headline: 'See You in the Snow', body: 'Kindly respond for travel details and winter lodge stays.', detail: 'RSVP by 15 November', particle: 'snow' },
    ],
  },
  {
    id: 'enchanted-forest-film',
    name: 'Enchanted Forest Falls',
    category: 'Nature & Seasons',
    subtitle: 'Woodland · 3 Scenes',
    description: 'Sunbeams through mossy pine canopies, woodland waterfalls & autumn gold.',
    scenes: [
      { id: 'ef1', label: 'Forest', backgroundId: 'enchanted-forest', eyebrow: 'Woodland Sanctuary', headline: 'Into the Pines', body: 'Soft mist and dappled sunbeams invite you to our forest gathering.', detail: '19 October 2026', particle: 'gold' },
      { id: 'ef2', label: 'Autumn', backgroundId: 'autumn-forest', eyebrow: 'Golden Hour', headline: 'Falling Autumn Leaves', body: 'Warm cider, acoustic guitar, and unhurried evening laughter.', detail: '5:00 PM · Mossy Clearing', particle: 'marigold' },
      { id: 'ef3', label: 'Twilight', backgroundId: 'forest-estate', eyebrow: 'Dinner Table', headline: 'Lanterns & Wine', body: 'Join us beneath whispering evergreens for a candlelit feast.', detail: 'RSVP by 1 October', particle: 'lanterns' },
    ],
  },
  {
    id: 'sunset-beach-romance',
    name: 'Golden Sunset Shoreline',
    category: 'Nature & Seasons',
    subtitle: 'Coastal · 3 Scenes',
    description: 'Silky canopy by gentle rolling waves painted in warm sunset coral.',
    scenes: [
      { id: 'sb1', label: 'Shore', backgroundId: 'sunset-beach', eyebrow: 'Coastal Celebration', headline: 'By the Ocean Tide', body: 'Soft golden light, ocean breeze, and warm sand beneath our feet.', detail: '27 November 2026 · Goa', particle: 'gold' },
      { id: 'sb2', label: 'Lagoon', backgroundId: 'golden-lagoon', eyebrow: 'Sunset Toast', headline: 'Amber Horizons', body: 'Raise a glass as the sun melts softly into shimmering waves.', detail: '5:30 PM · West Beach', particle: 'rose' },
      { id: 'sb3', label: 'Maldives', backgroundId: 'maldives-overwater', eyebrow: 'Save Your Spot', headline: 'Waves & Starlight', body: 'Stay late for beach lanterns, acoustic songs, and ocean air.', detail: 'RSVP by 1 November', particle: 'lanterns' },
    ],
  },
  {
    id: 'garden-botanical',
    name: 'Botanical Garden Romance',
    category: 'Nature & Seasons',
    subtitle: 'Floral · 3 Scenes',
    description: 'Soft hand-painted roses, dahlias, and drifting blush petals.',
    scenes: [
      { id: 'g1', label: 'Invitation', backgroundId: 'wedding-botanical', eyebrow: 'Together With Our Families', headline: 'Ananya & Kabir', body: 'Come witness our vows in a blooming sunlit conservatory.', detail: 'Saturday, 22 November 2026', particle: 'rose' },
      { id: 'g2', label: 'Blossom', backgroundId: 'kyoto-sakura', eyebrow: 'Afternoon Vows', headline: 'Garden Exchange', body: 'Soft strings, fresh blossoms, and promises spoken from the heart.', detail: '4:00 PM · The Rose Courtyard', particle: 'sakura' },
      { id: 'g3', label: 'Toast', backgroundId: 'celebration-gala', eyebrow: 'Toasts & Sweets', headline: 'Celebrate Love With Us', body: 'Stay for champagne, music, and an unforgettable evening together.', detail: 'RSVP by 10 November', particle: 'gold' },
    ],
  },
  {
    id: 'emerald-monsoon-mist',
    name: 'Emerald Monsoon & Mist',
    category: 'Nature & Seasons',
    subtitle: 'Rainforest · 3 Scenes',
    description: 'Lush emerald mountain valleys, mist waterfalls & golden twilight calm.',
    scenes: [
      { id: 'em1', label: 'Valley', backgroundId: 'bali-misty-emerald', eyebrow: 'Serene Sanctuary', headline: 'Misty Morning Escape', body: 'Lush green hills wrapped in soft golden clouds and quiet peace.', detail: '14 July 2027', particle: 'gold' },
      { id: 'em2', label: 'Falls', backgroundId: 'emerald-waterfall', eyebrow: 'Rushing Waters', headline: 'Monsoon Elegance', body: 'Nature’s soundtrack frames a serene weekend gathering.', detail: 'River Deck Pavilion', particle: 'rose' },
      { id: 'em3', label: 'Terrace', backgroundId: 'bali-terraces', eyebrow: 'Join Us', headline: 'Emerald Horizons', body: 'Celebrate slowly surrounded by fragrant blooms and mountain air.', detail: 'RSVP by 20 June', particle: 'gold' },
    ],
  },

  // ================= PARTIES & MILESTONES (4) =================
  {
    id: 'milestone-celebration',
    name: 'Golden Birthday Gala',
    category: 'Parties & Milestones',
    subtitle: 'Birthday · 3 Scenes',
    description: 'Warm champagne bokeh, velvet evening lights & glittering sparkles.',
    scenes: [
      { id: 'm1', label: 'Toast', backgroundId: 'celebration-gala', eyebrow: 'You Are Invited', headline: 'A Toast to Elena', body: 'Celebrating twenty-five radiant years of laughter and grace.', detail: 'Saturday, 19 December', particle: 'gold' },
      { id: 'm2', label: 'Evening', backgroundId: 'burgundy-velvet', eyebrow: 'Cocktails & Music', headline: 'Dinner Under Warm Lights', body: 'Great company, cake, music, and memories waiting to be made.', detail: '8:00 PM · Rooftop Lounge', particle: 'gold' },
      { id: 'm3', label: 'Night', backgroundId: 'sapphire-celestial', eyebrow: 'Save Your Spot', headline: 'Cheers to What’s Next', body: 'We cannot wait to raise a glass together.', detail: 'RSVP by 10 December', particle: 'stars' },
    ],
  },
  {
    id: 'celestial-reception',
    name: 'Midnight Cocktail Soirée',
    category: 'Parties & Milestones',
    subtitle: 'Cocktail · 3 Scenes',
    description: 'Starry constellations, gilded arches & black-tie sparkle.',
    scenes: [
      { id: 'c1', label: 'Opening', backgroundId: 'obsidian-deco', eyebrow: 'By Invitation Only', headline: 'Midnight Cocktail Gala', body: 'Craft cocktails, live quartet jazz, and sparkling city views.', detail: 'Saturday · 8:00 PM', particle: 'stars' },
      { id: 'c2', label: 'Desert', backgroundId: 'sahara-starlight', eyebrow: 'Under Open Stars', headline: 'An Evening to Remember', body: 'Fine dining, heartfelt toasts, and dancing into the night.', detail: 'Skyline Terrace', particle: 'gold' },
      { id: 'c3', label: 'RSVP', backgroundId: 'royal-evening', eyebrow: 'Black Tie Optional', headline: 'See You at Eight', body: 'Please confirm your presence as we celebrate in style.', detail: 'RSVP by 1 December', particle: 'stars' },
    ],
  },
  {
    id: 'anniversary-golden-film',
    name: '25th / 50th Anniversary Film',
    category: 'Parties & Milestones',
    subtitle: 'Jubilee · 3 Scenes',
    description: 'Romantic Venetian canals, sunset beaches & glowing champagne celebration.',
    scenes: [
      { id: 'an1', label: 'Story', backgroundId: 'sunset-beach', eyebrow: 'Twenty-Five Years', headline: 'Still My Favourite Story', body: 'Honoring a quarter-century of steadfast kindness and shared joy.', detail: '14 February 2027', particle: 'rose' },
      { id: 'an2', label: 'Venice', backgroundId: 'venice-canal', eyebrow: 'Golden Moments', headline: 'A Toast to Forever', body: 'Through every season and journey, love only grew brighter.', detail: '7:00 PM · Courtyard Hall', particle: 'gold' },
      { id: 'an3', label: 'Family', backgroundId: 'paris-couple', eyebrow: 'With Love', headline: 'Join Our Celebration', body: 'Family and dearest friends gather for dinner and dancing.', detail: 'RSVP by 20 January', particle: 'stars' },
    ],
  },
  {
    id: 'cappadocia-birthday-sky',
    name: 'Up & Away Birthday Film',
    category: 'Parties & Milestones',
    subtitle: 'Milestone · 3 Scenes',
    description: 'Pastel floating balloons, cherry blossoms & bright golden wishes.',
    scenes: [
      { id: 'cb1', label: 'Wish', backgroundId: 'cappadocia-balloons', eyebrow: 'Make a Wish', headline: 'Another Bright Orbit', body: 'May your new year lift you higher toward every dream you hold.', detail: 'Happy Birthday!', particle: 'gold' },
      { id: 'cb2', label: 'Blossoms', backgroundId: 'kyoto-sakura', eyebrow: 'Sweet Moments', headline: 'Joy & Laughter', body: 'Slow mornings, good friends, and memories worth keeping.', detail: 'With all our love', particle: 'sakura' },
      { id: 'cb3', label: 'Sparkle', backgroundId: 'aurora-violet', eyebrow: 'Celebrate Boldly', headline: 'Shine All Year Long', body: 'Cheers to a remarkable soul and an extraordinary year ahead.', detail: 'Raise a glass!', particle: 'stars' },
    ],
  },

  // ================= FESTIVALS & NOTES (3) =================
  {
    id: 'diwali-lanterns-film',
    name: 'Diwali Floating Diyas Film',
    category: 'Festivals & Notes',
    subtitle: 'Festival · 3 Scenes',
    description: 'Udaipur palace lake reflections, rising golden lanterns & marigold glow.',
    scenes: [
      { id: 'dw1', label: 'Diyas', backgroundId: 'midnight-palace', eyebrow: 'Shubh Deepavali', headline: 'Festival of Lights', body: 'May the glow of diyas bring quiet peace and abundant prosperity.', detail: 'Warm Festive Wishes', particle: 'lanterns' },
      { id: 'dw2', label: 'Amber', backgroundId: 'amber-lantern', eyebrow: 'Warmth & Joy', headline: 'Sweets, Song & Light', body: 'Gather around glowing lanterns for laughter, mithai, and cheer.', detail: 'Saturday · 7:30 PM', particle: 'marigold' },
      { id: 'dw3', label: 'Blessings', backgroundId: 'udaipur-lake', eyebrow: 'From Our Home', headline: 'Happy Diwali', body: 'Sending heartfelt light and blessings to you and your loved ones.', detail: 'With love & warmth', particle: 'gold' },
    ],
  },
  {
    id: 'christmas-snow-film',
    name: 'Christmas Alpine Snow Film',
    category: 'Festivals & Notes',
    subtitle: 'Holiday · 3 Scenes',
    description: 'Snowy Swiss Alps, emerald forest pines & gently drifting snowflakes.',
    scenes: [
      { id: 'xm1', label: 'Season', backgroundId: 'snow-alps', eyebrow: 'Season’s Greetings', headline: 'Joy & Quiet Peace', body: 'May your winter days glow with cozy warmth and treasured company.', detail: 'Merry Christmas', particle: 'snow' },
      { id: 'xm2', label: 'Forest', backgroundId: 'enchanted-forest', eyebrow: 'Winter Glow', headline: 'Peace on Earth', body: 'Wishing you gentle nights, warm hearth fires, and joyful mornings.', detail: 'Warm Holiday Wishes', particle: 'snow' },
      { id: 'xm3', label: 'New Year', backgroundId: 'northern-lights', eyebrow: 'Hello 2027', headline: 'Bright Days Ahead', body: 'Cheers to unhurried moments and courageous beginnings.', detail: 'Happy New Year', particle: 'stars' },
    ],
  },
  {
    id: 'apology-healing-film',
    name: 'Heartfelt Sorry & Peace Film',
    category: 'Festivals & Notes',
    subtitle: 'Apology · 3 Scenes',
    description: 'Misty serene forest waterfalls, calm twilight skies & gentle olive mist.',
    scenes: [
      { id: 'ap1', label: 'Pause', backgroundId: 'enchanted-forest', eyebrow: 'From the Heart', headline: 'I Am Truly Sorry', body: 'I regret the hurt my words caused. You mean far too much to me.', detail: 'Whenever you are ready', particle: 'gold' },
      { id: 'ap2', label: 'Calm', backgroundId: 'kyoto-sakura', eyebrow: 'Extending Peace', headline: 'Please Forgive Me', body: 'Good bonds deserve honesty and patience. I am here to listen.', detail: 'With genuine regret', particle: 'sakura' },
      { id: 'ap3', label: 'Begin', backgroundId: 'northern-lights', eyebrow: 'Turning the Page', headline: 'Let’s Begin Again', body: 'Thank you for your grace and for the warmth we share.', detail: 'Always caring', particle: 'stars' },
    ],
  },
];
