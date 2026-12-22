#!/usr/bin/env node
/**
 * Authkestra Minimalist Landing Page Automated Acceptance & SEO Verification
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(REPO_ROOT, 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');
const TOKENS_CSS = path.join(REPO_ROOT, 'src/styles/tokens.css');

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';
const CYAN = '\x1b[36m';
const GRAY = '\x1b[90m';

let totalChecks = 0;
let passedChecks = 0;
let failedChecks = 0;
const failures = [];

function check(title, fn) {
  totalChecks++;
  process.stdout.write(`  [..] ${title}...`);
  try {
    const details = fn();
    passedChecks++;
    process.stdout.write(`\r ${GREEN}✔ PASS${RESET} ${title}${details ? ` ${GRAY}(${details})${RESET}` : ''}\n`);
  } catch (err) {
    failedChecks++;
    const errMsg = err && err.message ? err.message : String(err);
    failures.push({ title, error: errMsg });
    process.stdout.write(`\r ${RED}✖ FAIL${RESET} ${title}\n`);
    console.error(`       ${RED}Error: ${errMsg}${RESET}`);
  }
}

console.log(`\n${BOLD}${CYAN}=== Authkestra Landing Page Automated Acceptance Verification ===${RESET}\n`);

if (!fs.existsSync(INDEX_HTML)) {
  console.error(`\n${RED}${BOLD}CRITICAL ERROR:${RESET} ${INDEX_HTML} not found.`);
  process.exit(1);
}

const html = fs.readFileSync(INDEX_HTML, 'utf8');

console.log(`\n${BOLD}1. Heading Hierarchy & Structural Integrity${RESET}`);

check('Exactly one <h1> element on the page', () => {
  const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (h1Matches.length !== 1) throw new Error(`Expected 1 <h1>, found ${h1Matches.length}`);
  const h1Text = h1Matches[0][1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  return `h1: "${h1Text.substring(0, 45)}..."`;
});

check('Valid non-skipping heading hierarchy', () => {
  const headingRegex = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  const headings = [];
  let match;
  while ((match = headingRegex.exec(html)) !== null) {
    headings.push({ level: parseInt(match[1], 10), text: match[2].replace(/<[^>]+>/g, '').trim() });
  }
  const firstH1Index = headings.findIndex((h) => h.level === 1);
  if (firstH1Index === -1) throw new Error('No h1 found');
  let prev = 1;
  for (let i = firstH1Index + 1; i < headings.length; i++) {
    if (headings[i].level > prev + 1) {
      throw new Error(`Skipped heading h${prev} -> h${headings[i].level} ("${headings[i].text}")`);
    }
    prev = headings[i].level;
  }
  return `${headings.length} headings validated`;
});

console.log(`\n${BOLD}2. Technical SEO & Social Metadata${RESET}`);

function getMetaContent(doc, attr, value) {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tagRe = /<meta\b[^>]*>/gi;
  const attrRe = new RegExp(`\\b${attr}=(?:"${escaped}"|'${escaped}')`, 'i');
  const contentRe = /\bcontent=(?:"([^"]*)"|'([^']*)')/i;
  for (const [tag] of doc.matchAll(tagRe)) {
    if (!attrRe.test(tag)) continue;
    const cm = tag.match(contentRe);
    if (cm) return (cm[1] ?? cm[2] ?? '').trim();
  }
  return null;
}

check('Canonical link points to https://authkestra.com/', () => {
  const m = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["'][^>]*>/i)
    || html.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\brel=["']canonical["'][^>]*>/i);
  if (!m || (m[1] !== 'https://authkestra.com/' && m[1] !== 'https://authkestra.com')) {
    throw new Error(`Unexpected canonical: ${m?.[1]}`);
  }
  return m[1];
});

check('Meta description tag present', () => {
  const desc = getMetaContent(html, 'name', 'description');
  if (!desc || desc.length < 30) throw new Error('Missing or short meta description');
  return `${desc.length} chars`;
});

check('OpenGraph tags present', () => {
  const values = {};
  const missing = [];
  for (const tag of ['og:title', 'og:description', 'og:image', 'og:url']) {
    const val = getMetaContent(html, 'property', tag);
    if (!val) missing.push(tag);
    else values[tag] = val;
  }
  if (missing.length > 0) throw new Error(`Missing or empty OpenGraph tag(s): ${missing.join(', ')}`);
  return `image=${values['og:image']}`;
});

check('Twitter Card tag present', () => {
  const card = getMetaContent(html, 'name', 'twitter:card');
  if (!card) throw new Error('Missing or empty twitter:card');
  return `card=${card}`;
});

console.log(`\n${BOLD}3. Structured Data (JSON-LD)${RESET}`);

const parsedSchemas = [];
check('Valid JSON-LD parses without errors', () => {
  const blocks = [...html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (!blocks.length) throw new Error('No JSON-LD block found');
  for (const b of blocks) {
    const parsed = JSON.parse(b[1].trim());
    if (Array.isArray(parsed['@graph'])) parsedSchemas.push(...parsed['@graph']);
    else parsedSchemas.push(parsed);
  }
  return `${parsedSchemas.length} schema definitions`;
});

check('JSON-LD contains SoftwareSourceCode', () => {
  const sw = parsedSchemas.find((s) => s['@type'] === 'SoftwareSourceCode' || s['@type'] === 'SoftwareApplication');
  if (!sw?.name) throw new Error('Missing SoftwareSourceCode');
  return sw.name;
});

check('JSON-LD contains WebSite', () => {
  const ws = parsedSchemas.find((s) => s['@type'] === 'WebSite');
  if (!ws?.url) throw new Error('Missing WebSite');
  return ws.url;
});

console.log(`\n${BOLD}4. Landing Page Structure & Recorded Demo Checks${RESET}`);

check('Hero lead contains <= 45 words', () => {
  const m = html.match(/<p\b[^>]*class=["'][^"']*\blead\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
  if (!m) throw new Error('Missing .lead');
  const words = m[1].replace(/<[^>]+>/g, '').trim().split(/\s+/).filter(Boolean);
  if (words.length > 45) throw new Error(`Hero lead has ${words.length} words`);
  return `${words.length} words`;
});

check('Recorded IDE demo video (#ak-demo-video) and chapter stills present', () => {
  if (!/id=["']ak-demo-video["']/i.test(html)) throw new Error('Missing #ak-demo-video');
  if (!/id=["']ak-demo-still["']/i.test(html)) throw new Error('Missing #ak-demo-still');
  if (!/\/ak-demo\.webm/i.test(html)) throw new Error('Missing /ak-demo.webm source');
  const webmPath = path.join(DIST_DIR, 'ak-demo.webm');
  if (!fs.existsSync(webmPath)) throw new Error('dist/ak-demo.webm missing');
  const webmSize = fs.statSync(webmPath).size;
  if (webmSize <= 20 * 1024) throw new Error(`dist/ak-demo.webm too small (${webmSize} bytes)`);
  for (const img of ['ak-demo-poster.png', 'ak-chapter-1.png', 'ak-chapter-2.png', 'ak-chapter-3.png']) {
    if (!fs.existsSync(path.join(DIST_DIR, img))) throw new Error(`dist/${img} missing`);
  }
  return `ak-demo.webm ${(webmSize / 1024).toFixed(1)} KB + 4 stills`;
});

check('Sections #wizard, #guarantees, and #cli exist', () => {
  for (const id of ['wizard', 'guarantees', 'cli']) {
    if (!new RegExp(`id=["']${id}["']`, 'i').test(html)) throw new Error(`Missing #${id} section`);
  }
  return '#wizard, #guarantees, #cli';
});

check('Interactive stepped ak CLI demo (#ak-demo) with ak init & ak add present', () => {
  if (!/id=["']ak-demo["']/i.test(html)) throw new Error('Missing #ak-demo');
  if (!/id=["']wiz-mode-init["']/i.test(html) || !/id=["']wiz-mode-add["']/i.test(html)) {
    throw new Error('Missing ak init / ak add mode buttons');
  }
  return '#ak-demo verified (ak init + ak add)';
});

check('Comparison section and tables absent', () => {
  if (/id=["']comparison["']/i.test(html) || /<table\b[^>]*>/i.test(html)) {
    throw new Error('Found comparison section or <table>');
  }
  return 'clean';
});

check('Zero @keyframes animations in dist/index.html and dist/_astro/*.css', () => {
  if (/@keyframes\b/i.test(html)) throw new Error('Found @keyframes in index.html');
  const astroDir = path.join(DIST_DIR, '_astro');
  if (fs.existsSync(astroDir)) {
    for (const file of fs.readdirSync(astroDir)) {
      if (!file.endsWith('.css')) continue;
      if (/@keyframes\b/i.test(fs.readFileSync(path.join(astroDir, file), 'utf8'))) {
        throw new Error(`Found @keyframes in _astro/${file}`);
      }
    }
  }
  return '0 @keyframes';
});

check('Zero play.authkestra.com references in dist/index.html', () => {
  if (/play\.authkestra\.com/i.test(html)) throw new Error('Found play.authkestra.com in dist/index.html');
  return 'clean';
});

console.log(`\n${BOLD}5. Design Token Immutability${RESET}`);

check('src/styles/tokens.css remains strictly unmodified (0 git diff)', () => {
  if (!fs.existsSync(TOKENS_CSS)) throw new Error('tokens.css missing');
  const base = process.env.TOKENS_BASE_REF || 'HEAD';
  const diff = execFileSync('git', ['diff', base, '--', 'src/styles/tokens.css'], { cwd: REPO_ROOT }).toString().trim();
  if (diff.length > 0) throw new Error(`src/styles/tokens.css differs from ${base}`);
  return `git diff against ${base} is strictly empty`;
});

console.log(`\n${BOLD}6. Legacy Documentation Redirects${RESET}`);

const REQUIRED_REDIRECTS = [
  'advanced/instrumentation',
  'advanced/op-server',
  'advanced/resource-server',
  'concepts/architecture',
  'concepts/typestate-builder',
  'guides/device-attestation',
  'guides/framework-integration',
  'guides/quickstart',
  'guides/wired-endpoints',
  'providers/bot-protection',
  'providers/client-credentials',
  'providers/device-flow',
  'providers/device-signatures',
  'providers/oauth2',
  'providers/oidc',
  'providers/passkeys',
  'providers/totp',
  'storage/implementing-stores',
  'storage/kv-store',
  'storage/overview',
  'storage/sql-store',
];

check(`All ${REQUIRED_REDIRECTS.length} legacy documentation redirects exist`, () => {
  for (const slug of REQUIRED_REDIRECTS) {
    const p = path.join(DIST_DIR, slug, 'index.html');
    if (!fs.existsSync(p)) throw new Error(`Missing redirect ${slug}`);
    const content = fs.readFileSync(p, 'utf8');
    if (!/http-equiv=["']refresh["']/i.test(content) || !/https:\/\/docs\.authkestra\.com\//i.test(content)) {
      throw new Error(`Malformed redirect ${slug}`);
    }
  }
  return `${REQUIRED_REDIRECTS.length} redirects verified`;
});

check('Redirect /concepts/comparison -> https://docs.authkestra.com/concepts/architecture/', () => {
  const p = path.join(DIST_DIR, 'concepts/comparison/index.html');
  if (!fs.existsSync(p)) throw new Error('Missing concepts/comparison redirect');
  if (!/https:\/\/docs\.authkestra\.com\/concepts\/architecture\//i.test(fs.readFileSync(p, 'utf8'))) {
    throw new Error('Bad target URL');
  }
  return 'verified';
});

console.log(`\n${BOLD}7. Search & AI Discovery Assets${RESET}`);

check('dist/llms.txt exists', () => {
  const p = path.join(DIST_DIR, 'llms.txt');
  if (!fs.existsSync(p)) throw new Error('Missing llms.txt');
  return `${fs.readFileSync(p, 'utf8').length} bytes`;
});

check('dist/robots.txt exists with Sitemap directive', () => {
  const p = path.join(DIST_DIR, 'robots.txt');
  if (!fs.existsSync(p) || !/Sitemap:/i.test(fs.readFileSync(p, 'utf8'))) {
    throw new Error('Missing or invalid robots.txt');
  }
  return 'valid';
});

check('Sitemap exists in dist/', () => {
  const has = fs.existsSync(path.join(DIST_DIR, 'sitemap.xml'))
    || fs.existsSync(path.join(DIST_DIR, 'sitemap-index.xml'));
  if (!has) throw new Error('Missing sitemap');
  return 'verified';
});

console.log(`\n${BOLD}=== Verification Summary ===${RESET}`);
console.log(`Total Checks:  ${totalChecks}`);
console.log(`Passed:        ${GREEN}${passedChecks}${RESET}`);
console.log(`Failed:        ${failedChecks > 0 ? RED : GREEN}${failedChecks}${RESET}`);

if (failedChecks > 0) {
  failures.forEach((f, i) => console.log(`  ${i + 1}. ${f.title}: ${f.error}`));
  process.exit(1);
}
