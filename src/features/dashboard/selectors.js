export function selectDashboardMetrics({ properties = [], payments = [], previousCollected = 0 }) {
    const totalExpected = properties.reduce((sum, p) => sum + Number(p.monthlyRevenue || 0), 0);
    const depositsHeld = properties.reduce((sum, p) => sum + Number(p.depositTotal || 0), 0);
    const totalUnits = properties.reduce((sum, p) => sum + Number(p.totalUnits || 0), 0);
    const occupiedUnits = properties.reduce((sum, p) => sum + Number(p.occupiedUnits || 0), 0);
    const vacantUnits = Math.max(0, totalUnits - occupiedUnits);
    const occupancyPct = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

    const collected = payments
        .filter((p) => p.status === 'paid')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const pending = payments
        .filter((p) => p.status === 'pending')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const overdue = payments
        .filter((p) => p.status === 'overdue')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    let deltaLabel = '-';
    if (previousCollected > 0) {
        const pct = Math.round(((collected - previousCollected) / previousCollected) * 100);
        deltaLabel = `${pct >= 0 ? '+' : ''}${pct}% vs last month`;
    } else if (collected > 0) {
        deltaLabel = 'New';
    }

    return {
        totalExpected,
        depositsHeld,
        totalUnits,
        occupiedUnits,
        vacantUnits,
        occupancyPct,
        collected,
        pending,
        overdue,
        deltaLabel,
    };
}

export function selectDueThisWeek(payments = [], now = new Date()) {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    return payments.filter((p) => {
        if (p.status === 'paid' || !p.dueDate) return false;
        const due = new Date(p.dueDate);
        return due >= start && due <= end;
    });
}
