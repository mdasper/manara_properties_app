import { ALL_FESTIVALS } from './festivals';
export function getGreeting({ role, name, language, now = new Date(), context = {}, }) {
    const firstName = name.trim().split(/\s+/)[0] || 'User';
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const key = `${mm}-${dd}`;
    const festival = ALL_FESTIVALS.find((f) => f.monthDay === key);
    const hour = now.getHours();
    let title = '';
    let emoji = '☀️';
    let tone = 'morning';
    if (festival) {
        title = `${language === 'ta' ? festival.taTitle : festival.enTitle}, ${firstName}`;
        emoji = festival.emoji;
        tone = 'festival';
    }
    else if (hour >= 5 && hour < 12) {
        title = language === 'ta' ? `காலை வணக்கம், ${firstName}` : `Good morning, ${firstName}`;
        emoji = '☀️';
        tone = 'morning';
    }
    else if (hour >= 12 && hour < 17) {
        title = language === 'ta' ? `மதிய வணக்கம், ${firstName}` : `Good afternoon, ${firstName}`;
        emoji = '🌤️';
        tone = 'afternoon';
    }
    else if (hour >= 17 && hour < 21) {
        title = language === 'ta' ? `மாலை வணக்கம், ${firstName}` : `Good evening, ${firstName}`;
        emoji = '🌆';
        tone = 'evening';
    }
    else {
        title = language === 'ta' ? `இனிய இரவு, ${firstName}` : `Good evening, ${firstName}`;
        emoji = '🌙';
        tone = 'night';
    }
    let subtitle = language === 'ta' ? 'எல்லாம் தயாராக உள்ளது' : 'Everything is up to date';
    if (role === 'admin') {
        if ((context.pendingApprovals ?? 0) > 0) {
            subtitle = `${context.pendingApprovals} approvals waiting`;
        }
        else if ((context.collectedAmount ?? 0) > 0) {
            subtitle = `₹${Math.round(context.collectedAmount ?? 0).toLocaleString('en-IN')} collected this month`;
        }
    }
    else if (role === 'manager') {
        if ((context.dueCount ?? 0) > 0) {
            subtitle = `${context.dueCount} rent collections due this week`;
        }
    }
    else if (role === 'tenant') {
        if (typeof context.daysUntilRentDue === 'number') {
            subtitle =
                context.daysUntilRentDue <= 0
                    ? 'All paid up, thank you'
                    : `Rent due in ${context.daysUntilRentDue} days`;
        }
    }
    return { title, subtitle, emoji, tone, festival: Boolean(festival) };
}
