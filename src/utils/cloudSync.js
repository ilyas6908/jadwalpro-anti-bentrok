/**
 * Adapter opsional Cloud Sync via Supabase REST API (table: jadwalpro_state).
 * Kredensial Supabase disimpan hanya di localStorage perangkat admin (tidak pernah di-commit).
 */
export const SUPABASE_SQL_SNIPPET = `create table if not exists jadwalpro_state (
  room_key text primary key,
  payload jsonb not null,
  updated_at timestamptz default now()
);

alter table jadwalpro_state enable row level security;

create policy "Baca publik jadwalpro"
  on jadwalpro_state for select using (true);

create policy "Tulis jadwalpro"
  on jadwalpro_state for insert with check (true);

create policy "Update jadwalpro"
  on jadwalpro_state for update using (true);`;

function validateBaseUrl(url = '') {
  try {
    const parsed = new URL(String(url).trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch {
    return '';
  }
  return '';
}

export async function pushStateToSupabase({ supabaseUrl, anonKey, roomKey, payload }) {
  const base = validateBaseUrl(supabaseUrl);
  if (!base || !anonKey?.trim() || !roomKey?.trim()) {
    throw new Error('URL Supabase, Anon Key, dan Kode Sekolah wajib diisi.');
  }
  const res = await fetch(`${base}/rest/v1/jadwalpro_state?on_conflict=room_key`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey.trim(),
      Authorization: `Bearer ${anonKey.trim()}`,
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify({
      room_key: roomKey.trim(),
      payload,
      updated_at: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gagal kirim ke Cloud (${res.status}): ${errText.slice(0, 120)}`);
  }
  return res.json();
}

export async function pullStateFromSupabase({ supabaseUrl, anonKey, roomKey }) {
  const base = validateBaseUrl(supabaseUrl);
  if (!base || !anonKey?.trim() || !roomKey?.trim()) {
    throw new Error('URL Supabase, Anon Key, dan Kode Sekolah wajib diisi.');
  }
  const res = await fetch(
    `${base}/rest/v1/jadwalpro_state?room_key=eq.${encodeURIComponent(roomKey.trim())}&select=payload,updated_at`,
    {
      headers: {
        apikey: anonKey.trim(),
        Authorization: `Bearer ${anonKey.trim()}`,
      },
    }
  );
  if (!res.ok) {
    throw new Error(`Gagal tarik dari Cloud (${res.status}).`);
  }
  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0 || !rows[0]?.payload) {
    throw new Error(`Data untuk kode "${roomKey}" belum ditemukan di Cloud.`);
  }
  return rows[0];
}
