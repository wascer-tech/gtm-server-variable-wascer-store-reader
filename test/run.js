// node test/run.js
const assert = require('assert');
const { run, execute, createSandbox, readSection } = require('./sandbox');

const DOC = { email: 'a@example.com', total: 0, pago: false, cliente: { nome: 'Ana', tags: ['vip'] }, vazio: null, texto: '' };
const read = (documentKey, more, request) => run(Object.assign({ documentId: 'p 1', documentKey }, more), {}, Object.assign({ answer: { statusCode: 200, body: JSON.stringify({ data: DOC }) } }, request));

const tests = {
  'pede o documento certo, com os cabeçalhos do container': () => {
    const { url, method, headers } = read('email').sent[0];
    assert.deepStrictEqual([url, method], ['https://store.example.com/get?document_key=p%201&collection=default', 'GET']);
    assert.deepStrictEqual(headers, { 'Content-Type': 'application/json', 'x-container-identifier': 'abc', 'x-user-id': 'conta' });
    assert.match(read('email', { collection: 'a/b' }).sent[0].url, /collection=a%2Fb$/);
  },
  'devolve o campo, inclusive dentro de objeto e lista': () => {
    assert.deepStrictEqual(['email', ' cliente.nome ', 'cliente.tags.0', 'cliente'].map((k) => read(k).result), ['a@example.com', 'Ana', 'vip', DOC.cliente]);
  },
  'zero e falso são valores, não ausência': () => {
    assert.deepStrictEqual([read('total').result, read('pago').result], [0, false]);
  },
  'campo ou documento que não existe devolve undefined': () => {
    for (const key of ['nada', 'vazio', 'texto', 'email.x', 'total.x', 'cliente.nome.x.y']) assert.strictEqual(read(key).result, undefined, key);
    for (const answer of [{ statusCode: 404, body: '{}' }, { statusCode: 200, body: '' }, { statusCode: 200, body: '<html>' }, { statusCode: 200, body: 'null' }, 'fail']) {
      assert.strictEqual(read('email', {}, { answer }).result, undefined);
    }
  },
  'sem ID do documento ou fora da Wascer não faz requisição': () => {
    assert.strictEqual(read('email', { documentId: undefined }).sent.length, 0);
    assert.strictEqual(read('email', {}, { headers: { 'x-url-api': undefined } }).sent.length, 0);
  },
  'o conteúdo do documento não vai para o log': () => {
    assert(!JSON.stringify([read('email').logs, read('nada').logs]).includes('example.com'));
  }
};

// Roda também os cenários do bloco ___TESTS___, os mesmos do editor do GTM.
const [scenarios, setup] = readSection('TESTS').split(/^setup: \|-$/m);
const dedent = (text) => text.replace(/^ {2,4}/gm, '');
scenarios.split(/^- name: /m).slice(1).forEach((block) => {
  tests['GTM: ' + block.split('\n')[0]] = () => {
    const { api, out } = createSandbox();
    const calls = {};
    const mock = (key, value) => { api[key] = typeof value === 'function' ? value : () => value; };
    const mockObject = (key, value) => { api[key] = value; };
    const spied = () => Object.fromEntries(Object.entries(api).map(([key, fn]) => [key,
      typeof fn === 'function' ? (...a) => { calls[key] = (calls[key] || 0) + 1; return fn(...a); } : fn]));
    const times = (key) => ({ gtmOnSuccess: out.success, gtmOnFailure: out.failure }[key] ?? calls[key] ?? 0);
    const assertThat = (v) => ({ isEqualTo: (x) => assert.deepStrictEqual(v, x), isUndefined: () => assert.strictEqual(v, undefined) });
    const assertApi = (key) => ({ wasCalled: () => assert(times(key), key + ' não foi chamado'), wasNotCalled: () => assert(!times(key), key + ' foi chamado') });
    const runCode = (data) => execute(spied(), Object.assign({ gtmOnSuccess: () => { out.success += 1; }, gtmOnFailure: () => { out.failure += 1; } }, data));
    new Function('mock', 'mockObject', 'runCode', 'assertThat', 'assertApi', 'require', dedent(setup) + '\n' + dedent(block.split('code: |-')[1]))(
      mock, mockObject, runCode, assertThat, assertApi, (key) => api[key]);
  };
});

let failed = 0;
for (const [name, test] of Object.entries(tests)) {
  try { test(); console.log('ok    ' + name); } catch (e) { failed += 1; console.log('FALHA ' + name + '\n      ' + e.message); }
}
console.log(`${Object.keys(tests).length - failed} de ${Object.keys(tests).length}`);
process.exit(failed ? 1 : 0);
