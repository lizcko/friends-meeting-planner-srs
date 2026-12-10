// Local, stateless fixture server for CI; not the Postman cloud service.
'use strict';
const http = require('node:http');
const assert = require('node:assert/strict');
const collection = require('./FriendsMeetingPlanner_API_Collection.json');
const examples = collection.item.flatMap(folder => folder.item.flatMap(item => item.response));
const port = Number(process.env.PORT || 8086);
const headers = {'Content-Type':'application/json; charset=utf-8'};
const send = (res, code, body) => { res.writeHead(code, headers); res.end(JSON.stringify(body)); };
function normalizedUrl(raw) {
  const u = new URL(raw.replace(/^\{\{base_url\}\}/, ''), 'http://localhost');
  return [u.pathname, [...u.searchParams.entries()].sort()];
}
http.createServer(async (req, res) => {
  if(req.url === '/health' && req.method === 'GET') return send(res, 200, {ok:true});
  const fixture = examples.find(e => e.name === req.headers['x-mock-response-name']);
  if (!fixture) return send(res, 404, {code:'MOCK_NOT_FOUND', error:'Select an example'});
  try {
    assert.equal(req.method, fixture.originalRequest.method);
    assert.deepEqual(normalizedUrl(req.url), normalizedUrl(fixture.originalRequest.url));
    let raw = '';
    for await (const chunk of req) { raw += chunk; if(raw.length > 65536) throw Error('Body too large'); }
    if (fixture.originalRequest.body) assert.deepEqual(JSON.parse(raw), JSON.parse(fixture.originalRequest.body.raw));
    else assert.equal(raw, '');
    send(res, fixture.code, JSON.parse(fixture.body));
  } catch (error) {
    send(res, 400, {code:'MOCK_REQUEST_MISMATCH', error:'Request does not match the selected example'});
  }
}).listen(port, '127.0.0.1', () => console.log('Local fixture server: http://127.0.0.1:' + port));
