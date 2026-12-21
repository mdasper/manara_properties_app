import { supabase, USE_MOCK } from '../../lib/supabase';
const MOCK_AGREEMENTS = [], MOCK_APPROVALS = [], MOCK_MAINTENANCE = [], MOCK_MANAGERS = [], MOCK_NOTIFICATIONS = [], MOCK_PAYMENTS = [], MOCK_PROPERTIES = [], MOCK_TENANTS = [], MOCK_UNITS = [];
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
let propertiesStore = [...MOCK_PROPERTIES];
const DEFAULT_PROP_IMAGES = {
    'prop-homes': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
    'prop-center': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800',
    'prop-grandeur': 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
};
export const propertyRepository = {
    async getAll() {
        if (!USE_MOCK && supabase) {
            const { data, error } = await supabase.from('properties').select('*').order('name');
            if (!error && Array.isArray(data)) {
                return data.map((p) => {
                    const fallbackImg = DEFAULT_PROP_IMAGES[p.id] ?? 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800';
                    const img = p.image_url || fallbackImg;
                    return {
                        id: p.id,
                        name: p.name,
                        category: p.category ?? 'mixed',
                        address: p.address ?? '',
                        area: p.area ?? 'Chennai',
                        areaSqFt: p.area_sq_ft ?? 0,
                        imageUrl: img,
                        photos: p.photos?.length ? p.photos : [img],
                        totalUnits: p.total_units ?? 0,
                        occupiedUnits: p.occupied_units ?? 0,
                        vacantUnits: p.vacant_units ?? 0,
                        monthlyRevenue: p.monthly_revenue ?? 0,
                        depositTotal: p.deposit_total ?? 0,
                        status: p.status ?? 'active',
                        isAvailable: p.is_available ?? true,
                        vacantSince: p.vacant_since ?? undefined,
                        managerId: p.manager_id ?? '',
                        unitOverrides: p.unit_overrides ?? {},
                    };
                });
            }
        }
        await delay(350);
        return [...propertiesStore];
    },
    async getById(id) {
        await delay(300);
        return propertiesStore.find((p) => p.id === id);
    },
    async getUnits(propertyId) {
        await delay(350);
        return MOCK_UNITS.filter((u) => u.propertyId === propertyId);
    },
    async create(input) {
        await delay(400);
        const created = { ...input, id: `prop-${Date.now()}` };
        propertiesStore = [created, ...propertiesStore];
        return created;
    },
    async update(id, patch) {
        if (!USE_MOCK && supabase) {
            const dbPatch = {};
            if (patch.name !== undefined)
                dbPatch.name = patch.name;
            if (patch.category !== undefined)
                dbPatch.category = patch.category;
            if (patch.address !== undefined)
                dbPatch.address = patch.address;
            if (patch.areaSqFt !== undefined)
                dbPatch.area_sq_ft = patch.areaSqFt;
            if (patch.monthlyRevenue !== undefined)
                dbPatch.monthly_revenue = patch.monthlyRevenue;
            if (patch.depositTotal !== undefined)
                dbPatch.deposit_total = patch.depositTotal;
            if (patch.isAvailable !== undefined)
                dbPatch.is_available = patch.isAvailable;
            if (patch.managerId !== undefined)
                dbPatch.manager_id = patch.managerId;
            if (patch.unitOverrides !== undefined)
                dbPatch.unit_overrides = patch.unitOverrides;
            if (patch.imageUrl !== undefined)
                dbPatch.image_url = patch.imageUrl;
            if (Object.keys(dbPatch).length > 0) {
                await supabase.from('properties').update(dbPatch).eq('id', id);
            }
            return { id, ...patch };
        }
        await delay(350);
        let updated;
        propertiesStore = propertiesStore.map((p) => {
            if (p.id !== id)
                return p;
            updated = { ...p, ...patch };
            return updated;
        });
        return updated;
    },
    async remove(id) {
        if (!USE_MOCK && supabase) {
            await supabase.from('tenants').delete().eq('id', id);
            return;
        }
        await delay(350);
        propertiesStore = propertiesStore.filter((p) => p.id !== id);
    },
};
let tenantsStore = [...MOCK_TENANTS];
let managersStore = [...MOCK_MANAGERS];
export const tenantRepository = {
    async getAll() {
        if (!USE_MOCK && supabase) {
            const { data, error } = await supabase.from('tenants').select('*').order('name');
            if (!error && Array.isArray(data)) {
                return data.map((t) => ({
                    id: t.id,
                    name: t.name,
                    phone: t.phone ?? '',
                    email: t.email ?? '',
                    propertyId: t.property_id ?? '',
                    propertyName: t.property_name ?? '',
                    unitNumber: t.unit_number ?? '',
                    rent: t.rent ?? 0,
                    deposit: t.deposit ?? 0,
                    areaSqFt: t.area_sq_ft ?? 0,
                    leaseStart: t.lease_start ?? '',
                    leaseEnd: t.lease_end ?? '',
                    rentStatus: t.rent_status ?? 'pending',
                    status: t.status ?? 'active',
                }));
            }
        }
        await delay(400);
        return [...tenantsStore];
    },
    async getById(id) {
        await delay(300);
        return tenantsStore.find((t) => t.id === id);
    },
    async create(input) {
        await delay(400);
        const created = { ...input, id: `ten-${Date.now()}` };
        tenantsStore = [created, ...tenantsStore];
        return created;
    },
    async update(id, patch) {
        if (!USE_MOCK && supabase) {
            const dbPatch = {};
            if (patch.name !== undefined)
                dbPatch.name = patch.name;
            if (patch.category !== undefined)
                dbPatch.category = patch.category;
            if (patch.address !== undefined)
                dbPatch.address = patch.address;
            if (patch.areaSqFt !== undefined)
                dbPatch.area_sq_ft = patch.areaSqFt;
            if (patch.monthlyRevenue !== undefined)
                dbPatch.monthly_revenue = patch.monthlyRevenue;
            if (patch.depositTotal !== undefined)
                dbPatch.deposit_total = patch.depositTotal;
            if (patch.isAvailable !== undefined)
                dbPatch.is_available = patch.isAvailable;
            if (patch.managerId !== undefined)
                dbPatch.manager_id = patch.managerId;
            if (patch.unitOverrides !== undefined)
                dbPatch.unit_overrides = patch.unitOverrides;
            if (patch.imageUrl !== undefined)
                dbPatch.image_url = patch.imageUrl;
            if (Object.keys(dbPatch).length > 0) {
                await supabase.from('properties').update(dbPatch).eq('id', id);
            }
            return { id, ...patch };
        }
        await delay(350);
        let updated;
        tenantsStore = tenantsStore.map((t) => {
            if (t.id !== id)
                return t;
            updated = { ...t, ...patch };
            return updated;
        });
        return updated;
    },
    async remove(id) {
        if (!USE_MOCK && supabase) {
            await supabase.from('tenants').delete().eq('id', id);
            return;
        }
        await delay(350);
        tenantsStore = tenantsStore.filter((t) => t.id !== id);
    },
};
export const managerRepository = {
    async getAll() {
        if (!USE_MOCK && supabase) {
            const { data, error } = await supabase.from('managers').select('*').order('name');
            if (!error && Array.isArray(data)) {
                return data.map((m) => ({
                    id: m.id,
                    name: m.name,
                    email: m.email,
                    phone: m.phone ?? '',
                    status: m.status ?? 'active',
                    active: m.status !== 'inactive',
                    assignedPropertyIds: m.id === 'user-mgr-1' ? ['prop-homes', 'prop-center'] : ['prop-grandeur'],
                }));
            }
        }
        await delay(350);
        return [...managersStore];
    },
    async create(input) {
        const created = { ...input, id: `mgr-${Date.now()}` };
        if (!USE_MOCK && supabase) {
            await supabase.from('managers').insert({
                id: created.id,
                name: created.name,
                email: created.email,
                phone: created.phone ?? '',
                status: created.active === false ? 'inactive' : 'active',
            });
            return created;
        }
        await delay(400);
        managersStore = [created, ...managersStore];
        return created;
    },
    async update(id, patch) {
        if (!USE_MOCK && supabase) {
            const dbPatch = {};
            if (patch.name !== undefined)
                dbPatch.name = patch.name;
            if (patch.email !== undefined)
                dbPatch.email = patch.email;
            if (patch.phone !== undefined)
                dbPatch.phone = patch.phone;
            if (patch.active !== undefined)
                dbPatch.status = patch.active ? 'active' : 'inactive';
            if (Object.keys(dbPatch).length > 0) {
                await supabase.from('managers').update(dbPatch).eq('id', id);
            }
            return { id, ...patch };
        }
        await delay(350);
        let updated;
        managersStore = managersStore.map((m) => {
            if (m.id !== id)
                return m;
            updated = { ...m, ...patch };
            return updated;
        });
        return updated;
    },
    async remove(id) {
        if (!USE_MOCK && supabase) {
            await supabase.from('managers').delete().eq('id', id);
            return;
        }
        await delay(350);
        managersStore = managersStore.filter((m) => m.id !== id);
    },
};
let paymentsStore = [...MOCK_PAYMENTS];
let approvalsStore = [...MOCK_APPROVALS];
export const paymentRepository = {
    async getAll() {
        if (!USE_MOCK && supabase) {
            const { data, error } = await supabase.from('payments').select('*').order('month', { ascending: false });
            if (!error && Array.isArray(data)) {
                return data.map((p) => ({
                    id: p.id,
                    tenantId: p.tenant_id ?? '',
                    tenantName: p.tenant_name ?? '',
                    propertyId: p.property_id ?? '',
                    propertyName: p.property_name ?? '',
                    unitNumber: p.unit_number ?? '',
                    amount: p.amount ?? 0,
                    month: p.month ?? '',
                    dueDate: p.due_date ?? '',
                    paidDate: p.paid_date ?? undefined,
                    status: p.status ?? 'pending',
                    mode: p.mode ?? 'UPI',
                }));
            }
        }
        await delay(400);
        return [...paymentsStore];
    },
    async getByTenant(tenantId) {
        await delay(300);
        return paymentsStore.filter((p) => p.tenantId === tenantId);
    },
    async create(input) {
        const id = `pay-${Date.now()}`;
        if (!USE_MOCK && supabase) {
            const row = {
                id,
                tenant_id: input.tenantId ?? null,
                tenant_name: input.tenantName ?? '',
                property_id: input.propertyId ?? null,
                property_name: input.propertyName ?? '',
                unit_number: input.unitNumber ?? '',
                amount: input.amount ?? 0,
                month: input.month ?? '',
                due_date: input.dueDate ?? '',
                paid_date: input.paidDate ?? null,
                status: input.status ?? 'pending',
                mode: input.mode ?? 'UPI',
            };
            const { data, error } = await supabase.from('payments').insert(row).select().single();
            if (error) {
                console.error('[paymentRepository.create]', error.message, error.details);
            }
            if (!error && data) {
                return {
                    id: data.id,
                    tenantId: data.tenant_id ?? '',
                    tenantName: data.tenant_name ?? '',
                    propertyId: data.property_id ?? '',
                    propertyName: data.property_name ?? '',
                    unitNumber: data.unit_number ?? '',
                    amount: data.amount ?? 0,
                    month: data.month ?? '',
                    dueDate: data.due_date ?? '',
                    paidDate: data.paid_date ?? undefined,
                    status: data.status ?? 'pending',
                    mode: data.mode ?? 'UPI',
                };
            }
        }
        await delay(350);
        const created = { ...input, id };
        paymentsStore = [created, ...paymentsStore];
        return created;
    },
    async update(id, patch) {
        if (!USE_MOCK && supabase) {
            const dbPatch = {};
            if (patch.status !== undefined)
                dbPatch.status = patch.status;
            if (patch.mode !== undefined)
                dbPatch.mode = patch.mode;
            if (patch.paidDate !== undefined)
                dbPatch.paid_date = patch.paidDate;
            if (patch.amount !== undefined)
                dbPatch.amount = patch.amount;
            const { data, error } = await supabase.from('payments').update(dbPatch).eq('id', id).select().single();
            if (!error && data) {
                return {
                    id: data.id,
                    tenantId: data.tenant_id ?? '',
                    tenantName: data.tenant_name ?? '',
                    propertyId: data.property_id ?? '',
                    propertyName: data.property_name ?? '',
                    unitNumber: data.unit_number ?? '',
                    amount: data.amount ?? 0,
                    month: data.month ?? '',
                    dueDate: data.due_date ?? '',
                    paidDate: data.paid_date ?? undefined,
                    status: data.status ?? 'pending',
                    mode: data.mode ?? 'UPI',
                };
            }
        }
        await delay(300);
        let updated;
        paymentsStore = paymentsStore.map((p) => {
            if (p.id !== id)
                return p;
            updated = { ...p, ...patch };
            return updated;
        });
        return updated;
    },
    async remove(id) {
        if (!USE_MOCK && supabase) {
            await supabase.from('payments').delete().eq('id', id);
            return;
        }
        await delay(300);
        paymentsStore = paymentsStore.filter((p) => p.id !== id);
    },
};
export const approvalRepository = {
    async list(status) {
        await delay(350);
        if (!status)
            return [...approvalsStore];
        return approvalsStore.filter((a) => a.status === status);
    },
    async getById(id) {
        await delay(250);
        return approvalsStore.find((a) => a.id === id);
    },
    async create(input) {
        await delay(350);
        const created = {
            ...input,
            id: `apr-${Date.now()}`,
            status: 'pending',
            history: [
                {
                    id: `h-${Date.now()}`,
                    action: 'Submitted request',
                    actor: input.requesterName,
                    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                },
            ],
            createdAt: new Date().toISOString(),
        };
        approvalsStore = [created, ...approvalsStore];
        return created;
    },
    async approve(id, adminComment) {
        await delay(350);
        let updated;
        approvalsStore = approvalsStore.map((a) => {
            if (a.id !== id)
                return a;
            updated = {
                ...a,
                status: 'approved',
                adminComment,
                history: [
                    ...a.history,
                    {
                        id: `h-${Date.now()}`,
                        action: 'Approved by Admin',
                        actor: 'MANARA Admin',
                        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                    },
                ],
            };
            return updated;
        });
        return updated;
    },
    async reject(id, adminComment) {
        await delay(350);
        let updated;
        approvalsStore = approvalsStore.map((a) => {
            if (a.id !== id)
                return a;
            updated = {
                ...a,
                status: 'rejected',
                adminComment,
                history: [
                    ...a.history,
                    {
                        id: `h-${Date.now()}`,
                        action: 'Rejected by Admin',
                        actor: 'MANARA Admin',
                        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                    },
                ],
            };
            return updated;
        });
        return updated;
    },
    async cancel(id) {
        await delay(300);
        approvalsStore = approvalsStore.filter((a) => a.id !== id);
    },
    async resubmit(id, reason) {
        await delay(300);
        let updated;
        approvalsStore = approvalsStore.map((a) => {
            if (a.id !== id)
                return a;
            updated = {
                ...a,
                status: 'pending',
                reason,
                history: [
                    ...a.history,
                    {
                        id: `h-${Date.now()}`,
                        action: 'Resubmitted by Manager',
                        actor: a.requesterName,
                        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                    },
                ],
            };
            return updated;
        });
        return updated;
    },
};
let agreementsStore = [...MOCK_AGREEMENTS];
let maintenanceStore = [...MOCK_MAINTENANCE];
export const operationsRepository = {
    async getAgreements() {
        await delay(350);
        return [...agreementsStore];
    },
    async renewAgreement(id, patch) {
        await delay(350);
        let updated;
        agreementsStore = agreementsStore.map((a) => {
            if (a.id !== id)
                return a;
            updated = { ...a, ...patch, status: 'active' };
            return updated;
        });
        return updated;
    },
    async getMaintenance() {
        await delay(350);
        return [...maintenanceStore];
    },
    async createMaintenance(input) {
        await delay(350);
        const created = {
            ...input,
            id: `maint-${Date.now()}`,
            createdAt: new Date().toISOString().slice(0, 10),
        };
        maintenanceStore = [created, ...maintenanceStore];
        return created;
    },
    async updateMaintenance(id, patch) {
        await delay(300);
        let updated;
        maintenanceStore = maintenanceStore.map((m) => {
            if (m.id !== id)
                return m;
            updated = { ...m, ...patch };
            return updated;
        });
        return updated;
    },
    async getApprovals() {
        await delay(320);
        return [...MOCK_APPROVALS];
    },
    async getNotifications() {
        await delay(300);
        return [...MOCK_NOTIFICATIONS];
    },
};
