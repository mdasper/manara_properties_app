import { getGreeting } from '../getGreeting';
// Lightweight unit test suite for getGreeting
export function runGreetingTests() {
    const morning = getGreeting({
        role: 'admin',
        name: 'Karthik Kumar',
        language: 'en',
        now: new Date(2026, 5, 10, 9, 0),
        context: { pendingApprovals: 3 },
    });
    if (!morning.title.includes('Good morning, Karthik'))
        throw new Error('Morning greeting failed');
    if (!morning.subtitle.includes('3 approvals'))
        throw new Error('Admin subtitle failed');
    const tamil = getGreeting({
        role: 'tenant',
        name: 'Kumar',
        language: 'ta',
        now: new Date(2026, 5, 10, 14, 0),
        context: { daysUntilRentDue: 5 },
    });
    if (!tamil.title.includes('மதிய வணக்கம்'))
        throw new Error('Tamil afternoon failed');
    const pongal = getGreeting({
        role: 'manager',
        name: 'Senthil',
        language: 'en',
        now: new Date(2026, 0, 14, 10, 0),
    });
    if (!pongal.festival || !pongal.title.includes('Pongal'))
        throw new Error('Festival override failed');
}
