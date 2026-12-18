import { supabase } from '../../lib/supabase';
export async function uploadFileToBucket(bucket, path, fileBody) {
    const { error } = await supabase.storage.from(bucket).upload(path, fileBody, { upsert: true });
    if (error)
        throw error;
    if (bucket === 'id-proofs' || bucket === 'agreements') {
        const { data, error: signErr } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
        if (signErr)
            throw signErr;
        return data.signedUrl;
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
}
export function subscribeToRealtime(onEvent) {
    const channel = supabase
        .channel('rentease-realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'approval_requests' }, () => onEvent('approval_requests'))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_requests' }, () => onEvent('maintenance_requests'))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => onEvent('notifications'))
        .subscribe();
    return () => {
        void supabase.removeChannel(channel);
    };
}
export const supabasePropertyRepo = {
    async getAll() {
        const { data, error } = await supabase.from('properties').select('*');
        if (error)
            throw error;
        return (data ?? []);
    },
};
export const supabaseTenantRepo = {
    async getAll() {
        const { data, error } = await supabase.from('tenants').select('*');
        if (error)
            throw error;
        return (data ?? []);
    },
};
export const supabasePaymentRepo = {
    async getAll() {
        const { data, error } = await supabase.from('payments').select('*');
        if (error)
            throw error;
        return (data ?? []);
    },
};
export const supabaseApprovalRepo = {
    async list() {
        const { data, error } = await supabase.from('approval_requests').select('*');
        if (error)
            throw error;
        return (data ?? []);
    },
    async approve(id, adminComment) {
        const { error } = await supabase.rpc('approve_request', {
            p_request_id: id,
            p_admin_comment: adminComment ?? null,
        });
        if (error)
            throw error;
    },
};
export const supabaseMaintenanceRepo = {
    async getAll() {
        const { data, error } = await supabase.from('maintenance_requests').select('*');
        if (error)
            throw error;
        return (data ?? []);
    },
};
