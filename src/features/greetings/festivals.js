// Fixed-date festivals
export const FIXED_FESTIVALS = [
    { monthDay: '01-01', enTitle: 'Happy New Year', taTitle: 'புத்தாண்டு நல்வாழ்த்துக்கள்', emoji: '🎉' },
    { monthDay: '01-14', enTitle: 'Happy Pongal', taTitle: 'இனிய பொங்கல் நல்வாழ்த்துக்கள்', emoji: '🌾' },
    { monthDay: '01-26', enTitle: 'Happy Republic Day', taTitle: 'குடியரசு தின வாழ்த்துக்கள்', emoji: '🇮🇳' },
    { monthDay: '04-14', enTitle: 'Happy Tamil New Year', taTitle: 'தமிழ் புத்தாண்டு வாழ்த்துக்கள்', emoji: '🌸' },
    { monthDay: '08-15', enTitle: 'Happy Independence Day', taTitle: 'சுதந்திர தின வாழ்த்துக்கள்', emoji: '🇮🇳' },
    { monthDay: '12-25', enTitle: 'Merry Christmas', taTitle: 'இனிய கிறிஸ்துமஸ் வாழ்த்துக்கள்', emoji: '🎄' },
];
// Lunar-calendar festivals — owner must verify and update dates each year
export const LUNAR_FESTIVALS_2026 = [
    { monthDay: '03-21', enTitle: 'Eid Mubarak', taTitle: 'ஈத் முபாரக்', emoji: '🌙', isLunar: true },
    { monthDay: '11-08', enTitle: 'Happy Diwali', taTitle: 'இனிய தீபாவளி நல்வாழ்த்துக்கள்', emoji: '🪔', isLunar: true },
];
export const ALL_FESTIVALS = [...FIXED_FESTIVALS, ...LUNAR_FESTIVALS_2026];
