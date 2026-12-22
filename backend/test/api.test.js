// API tests. They need a database seeded from database/greenlist_registry_db.sql.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, unlinkSync } = require('node:fs');
const path = require('node:path');

const app = require('../app');
const db = require('../helpers/db');

const run = Date.now().toString(36); // keeps usernames unique between runs
const uploaded = [];
let server;
let base;

before(async () => {
  server = app.listen(0, 'localhost');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});

after(async () => {
  uploaded.filter(existsSync).forEach(unlinkSync);
  server.close();
  await db.$pool.end();
});


const send = async (method, url, { cookie, json, form } = {}) => {
  const headers = {};
  if (cookie) headers.cookie = cookie;
  if (json) headers['content-type'] = 'application/json';
  const res = await fetch(base + url, { method, headers, body: json ? JSON.stringify(json) : form });
  const text = await res.text();
  return {
    status: res.status,
    cookie: res.headers.get('set-cookie')?.split(';')[0],
    body: text.startsWith('{') ? JSON.parse(text) : text
  };
}

const formOf = (fields) => {
  const form = new FormData();
  Object.entries(fields).forEach(([name, value]) => form.append(name, value));
  return form;
}

const profile = (username, extra = {}) => ({
  username,
  firstname: 'Test',
  lastname: 'Person',
  password: 'secret-1',
  email: `${username}@example.test`,
  ...extra
});

const register = async (name, extra) => {
  const username = `${name}${run}`;
  const res = await send('POST', '/creators/add', { form: formOf(profile(username, extra)) });
  assert.equal(res.body.status, 'success');
  return { username, cookie: res.cookie, id: res.body.payload.id, payload: res.body.payload };
}

const reclaimForm = (extra = {}) => formOf({
  name: 'Test fabric',
  composition: 'cotton',
  quantity_num: '3',
  quantity_label: 'lbs',
  body: 'A test post',
  is_need: 'false',
  ...extra
});

const savedFile = (url) => {
  const file = path.join(__dirname, '../public', new URL(url).pathname);
  uploaded.push(file);
  return file;
}


test('a seeded demo creator can log in and gets a protected cookie', async () => {
  const res = await fetch(`${base}/creators/auth`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'EmilyS', password: '123' })
  });
  const body = await res.json();

  assert.equal(body.status, 'success');
  assert.equal(body.payload.password, undefined);
  assert.match(res.headers.get('set-cookie'), /creatorId=s%3A1\./);
  assert.match(res.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
});

test('a wrong password or unknown user gets no cookie and no details', async () => {
  for (const username of ['EmilyS', 'nobody']) {
    const res = await send('POST', '/creators/auth', { json: { username, password: 'wrong' } });
    assert.equal(res.body.status, 'fail');
    assert.equal(res.body.payload, null);
    assert.equal(res.cookie, undefined);
  }
});

test('registration stores a hash, never the password', async () => {
  const user = await register('hash');
  const row = await db.one('SELECT password FROM creators WHERE id = $1', [user.id]);

  assert.equal(user.payload.password, undefined);
  assert.match(row.password, /^[0-9a-f]{32}:[0-9a-f]{128}$/);
});

test('a taken username is reported without database details', async () => {
  const user = await register('taken');
  const res = await send('POST', '/creators/add', { form: formOf(profile(user.username)) });

  assert.equal(res.body.payload, 'error: username or email already exists');
});

test('changes need a login, and a forged cookie does not count', async () => {
  const forged = 'creatorId=s%3A1.not-a-real-signature';
  for (const cookie of [undefined, forged, 'creatorId=1']) {
    assert.equal((await send('PATCH', '/creators/edit/1', { cookie })).status, 401);
    assert.equal((await send('POST', '/reclaims/add', { cookie, form: reclaimForm() })).status, 401);
    assert.equal((await send('DELETE', '/reclaims/delete/1', { cookie })).status, 401);
  }
});

test('a creator can edit only their own profile', async () => {
  const user = await register('editor');
  const changes = () => formOf(profile(user.username, { password: 'secret-2', about: 'new text' }));

  const other = await send('PATCH', '/creators/edit/1', { cookie: user.cookie, form: changes() });
  const own = await send('PATCH', `/creators/edit/${user.id}`, { cookie: user.cookie, form: changes() });
  const login = await send('POST', '/creators/auth', { json: { username: user.username, password: 'secret-2' } });

  assert.equal(other.status, 403);
  assert.equal(own.body.payload.about, 'new text');
  assert.equal(login.body.status, 'success');
});

test('a post belongs to the logged in creator, whatever the request claims', async () => {
  const author = await register('author');
  const stranger = await register('stranger');

  const added = await send('POST', '/reclaims/add', { cookie: author.cookie, form: reclaimForm({ creator_id: '1' }) });
  const { id, creator_id } = added.body.payload;
  const strangerDelete = await send('DELETE', `/reclaims/delete/${id}`, { cookie: stranger.cookie });
  const authorDelete = await send('DELETE', `/reclaims/delete/${id}`, { cookie: author.cookie });

  assert.equal(creator_id, author.id);
  assert.equal(strangerDelete.status, 404);
  assert.equal(authorDelete.body.status, 'success');
});

test('an upload is saved under a new name with a safe extension', async () => {
  const user = await register('photo');
  const form = reclaimForm();
  form.append('reclaimPhotos', new Blob(['<script></script>'], { type: 'image/png' }), 'page.html');

  const added = await send('POST', '/reclaims/add', { cookie: user.cookie, form });
  const url = added.body.payload.photos[0].photo_url;

  assert.match(url, /\/images\/reclaims\/[0-9a-f-]{36}\.png$/);
  assert.ok(existsSync(savedFile(url)));
  const served = await fetch(base + new URL(url).pathname);
  assert.equal(served.headers.get('content-type'), 'image/png');
  assert.equal(served.headers.get('x-content-type-options'), 'nosniff');
});

test('a file that is not an accepted image type is not saved', async () => {
  const user = await register('nopage');
  const form = reclaimForm();
  form.append('reclaimPhotos', new Blob(['<svg/>'], { type: 'image/svg+xml' }), 'drawing.svg');

  const added = await send('POST', '/reclaims/add', { cookie: user.cookie, form });

  assert.equal(added.body.status, 'success');
  assert.equal(added.body.payload.photos, undefined);
});

test('supplier records never include a password', async () => {
  const res = await send('GET', '/resourcers/1');

  assert.equal(res.body.payload.company, 'Organic Cotton Plus');
  assert.equal(res.body.payload.password, undefined);
});

test('routes with no owner to check refuse changes', async () => {
  const user = await register('closed');
  const routes = [
    ['POST', '/resourcers/add'],
    ['PATCH', '/resourcers/edit/1'],
    ['POST', '/products/add'],
    ['DELETE', '/products/delete/1'],
    ['POST', '/photos/add/'],
    ['DELETE', '/photos/delete/1']
  ];
  for (const [method, url] of routes) {
    assert.equal((await send(method, url, { cookie: user.cookie })).status, 403, `${method} ${url}`);
  }
});

test('security headers are sent and images stay usable by the frontend', async () => {
  const res = await fetch(`${base}/images/materials/hemp.jpeg`);

  assert.equal(res.headers.get('cross-origin-resource-policy'), 'same-site');
  assert.ok(res.headers.get('content-security-policy'));
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
});

test('an unknown route returns 404', async () => {
  assert.equal((await send('GET', '/nothing-here')).status, 404);
});
