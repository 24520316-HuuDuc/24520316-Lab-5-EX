/**
 * Stress test: bắn N request PATCH đồng thời vào cùng 1 reel, rồi so sánh
 * số endorsements trước/sau. Atomic $inc => delta === số request thành công.
 *
 *   npm run stress                 # 200 request vào reel đầu tiên
 *   npm run stress -- 500          # 500 request
 *   npm run stress -- 300 --id=<reelId>
 *   npm run stress:naive -- 200    # so sánh với route read-modify-write (cần ENABLE_NAIVE_DEMO=true)
 */
const BASE = process.env.API_BASE || 'http://localhost:5000';
const args = process.argv.slice(2);
const N = Number(args.find((a) => /^\d+$/.test(a)) ?? 200);
const naive = args.includes('--naive');
const idArg = args.find((a) => a.startsWith('--id='))?.slice(5);
const route = naive ? 'endorse-naive' : 'endorse';

async function getJson(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${url} -> ${res.status} ${await res.text()}`);
  return res.json();
}

let id = idArg;
if (!id) {
  const reels = await getJson(`${BASE}/api/v2/reels`);
  if (!reels.length) throw new Error('No reels found. Run `npm run seed` first.');
  id = reels[0]._id;
}

const before = (await getJson(`${BASE}/api/v2/reels/${id}`)).endorsements;
console.log(`\n▶ Stress test  route=PATCH /api/v2/reels/:id/${route}`);
console.log(`  reel=${id}  concurrent requests=${N}  before=${before}`);

const t0 = performance.now();
const results = await Promise.allSettled(
  Array.from({ length: N }, () => getJson(`${BASE}/api/v2/reels/${id}/${route}`, { method: 'PATCH' }))
);
const ms = Math.round(performance.now() - t0);

const ok = results.filter((r) => r.status === 'fulfilled').length;
const failed = N - ok;
const after = (await getJson(`${BASE}/api/v2/reels/${id}`)).endorsements;
const delta = after - before;
const lost = ok - delta;

console.table([{ requests: N, '2xx': ok, failed, before, after, delta, 'lost updates': lost, 'time (ms)': ms }]);

if (failed) console.log('  first error:', results.find((r) => r.status === 'rejected').reason.message);

if (lost === 0 && failed === 0) {
  console.log(`✅ PASS – ${ok} concurrent endorsements → +${delta}. Không mất lượt nào (atomic).`);
  process.exit(0);
} else {
  console.log(`❌ FAIL – mất ${lost} lượt endorse do race condition${failed ? `, ${failed} request lỗi` : ''}.`);
  process.exit(1);
}
