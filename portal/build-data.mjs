import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const WEEKS_DIR = path.join(ROOT, 'guidebook', 'weeks');
const OUT_DIR = path.join(import.meta.dirname, 'data');

fs.mkdirSync(OUT_DIR, { recursive: true });

const PHASES = [
  { id: 1, title: 'E-Commerce & Shopify Fundamentals', weeks: [1], level: 'Beginner', service: 'Shopify Store Setup', pricing: '$50–$200' },
  { id: 2, title: 'Web Development Fundamentals', weeks: [2, 3], level: 'Junior Frontend', service: 'Responsive Frontend Development', pricing: '$50–$200' },
  { id: 3, title: 'Shopify Liquid & Theme Architecture', weeks: [4, 5, 6], level: 'Junior Shopify Dev', service: 'Liquid Customization & Custom Sections', pricing: '$50–$300' },
  { id: 4, title: 'Professional Theme Development', weeks: [7, 8, 9], level: 'Theme Developer', service: 'Complete Custom Theme & Store Redesign', pricing: '$300–$1,500' },
  { id: 5, title: 'Advanced JavaScript & Shopify AJAX', weeks: [10, 11], level: 'Advanced Theme Dev', service: 'Advanced Cart & Shopify Bug Fixing', pricing: '$300–$1,500' },
  { id: 6, title: 'CRO, Performance & Technical SEO', weeks: [12, 13], level: 'Optimization Dev', service: 'CRO, Speed Optimization & Technical SEO', pricing: '$200–$1,500' },
  { id: 7, title: 'Analytics & Marketing Integrations', weeks: [14], level: 'Tracking Specialist', service: 'Web Pixels, GA4, CAPI & Klaviyo', pricing: '$200–$1,500' },
  { id: 8, title: 'Shopify Automation (Flow & n8n)', weeks: [15, 16], level: 'Automation Dev', service: 'Shopify Business Automation', pricing: '$200–$1,500' },
  { id: 9, title: 'Shopify App Development', weeks: [17, 18, 19, 20], level: 'Full-Stack Shopify Dev', service: 'Custom Embedded Shopify Apps', pricing: '$500–$3,000' },
  { id: 10, title: 'Advanced Integrations & Backend', weeks: [21, 22], level: 'Integration Engineer', service: 'API Integrations, WMS & Migrations', pricing: '$500–$3,000' },
  { id: 11, title: 'AI-Powered Shopify Development', weeks: [23, 24, 25], level: 'AI E-Commerce Dev', service: 'AI Shopping & Merchant Assistants', pricing: '$1,000–$5,000+' },
  { id: 12, title: 'Portfolio, Freelancing & Remote Jobs', weeks: [26], level: 'Professional Dev', service: '7 Case Studies & Career Launch', pricing: '$1,000–$5,000+' },
];

function parseWeekFile(filePath, weekNum) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const titleMatch = raw.match(/^#\s+(.+)$/m);
  const weekTitle = titleMatch ? titleMatch[1].trim() : `Week ${String(weekNum).padStart(2, '0')}`;

  const dayRegex = /^### Day (\d+)\s*[—–-]\s*(.+)$/gm;
  const matches = [...raw.matchAll(dayRegex)];
  const days = [];

  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const dayNum = Number(matches[i][1]);
    const dayTitle = matches[i][2].trim();
    const body = raw.slice(start + matches[i][0].length, end).trim();

    const checklistItems = [...body.matchAll(/^- \[ \]\s+(.+)$/gm)].map((m) => m[1].trim());
    const phase = PHASES.find((p) => p.weeks.includes(weekNum))?.id ?? 1;

    days.push({
      day: dayNum,
      week: weekNum,
      phase,
      title: dayTitle,
      checklistCount: checklistItems.length,
      markdown: body,
    });
  }

  return {
    week: weekNum,
    title: weekTitle,
    phase: PHASES.find((p) => p.weeks.includes(weekNum))?.id ?? 1,
    days,
  };
}

const weekFiles = fs
  .readdirSync(WEEKS_DIR)
  .filter((f) => /^Week-\d+\.md$/.test(f))
  .sort();

const weeks = weekFiles.map((file, idx) => parseWeekFile(path.join(WEEKS_DIR, file), idx + 1));

const extras = {
  setup: fs.readFileSync(path.join(ROOT, 'guidebook', '00-Zero-to-Setup-Windows-Guide.md'), 'utf8'),
  troubleshooting: fs.readFileSync(path.join(ROOT, 'guidebook', '00-Beginner-Troubleshooting-Guide.md'), 'utf8'),
  freelance: fs.readFileSync(path.join(ROOT, 'guidebook', '00-Freelance-and-Interview-Playbook.md'), 'utf8'),
  clients: fs.readFileSync(path.join(ROOT, 'guidebook', '00-Client-Simulations-12-Projects.md'), 'utf8'),
  cheatsheet: fs.readFileSync(path.join(ROOT, 'CHEATSHEET-2026.md'), 'utf8'),
};

const products = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'velora-30-products.json'), 'utf8'));

const payload = {
  generatedAt: new Date().toISOString(),
  totalDays: weeks.reduce((sum, w) => sum + w.days.length, 0),
  phases: PHASES,
  weeks,
  extras,
  products,
};

fs.writeFileSync(path.join(OUT_DIR, 'curriculum.json'), JSON.stringify(payload), 'utf8');
fs.writeFileSync(
  path.join(OUT_DIR, 'curriculum.js'),
  `window.VELORA_CURRICULUM = ${JSON.stringify(payload)};\n`,
  'utf8'
);

console.log(`Built curriculum: ${weeks.length} weeks, ${payload.totalDays} days, ${products.length} products.`);
