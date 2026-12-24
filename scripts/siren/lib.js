// shared helpers: launch a phone-sized browser. Pictures and films land in scripts/siren/out (not in git)
// PW_MODULE: where Playwright is, PW_CHROMIUM: which browser to use, both optional
const fs = require('fs'), path = require('path'), { chromium } = require(process.env.PW_MODULE || 'playwright');
for (const d of ['shots', 'film', 'brand']) fs.mkdirSync(path.join(__dirname, 'out', d), { recursive: true }); process.chdir(path.join(__dirname, 'out'));
exports.launch = (opt = {}) => chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'], ...opt });
exports.phone = async (b, o = {}) => {
  const ctx = await b.newContext({ viewport: { width: o.w || 393, height: o.h || 852 }, deviceScaleFactor: o.dpr || 2, hasTouch: true, isMobile: true, locale: 'th-TH', timezoneId: 'Asia/Bangkok', userAgent: o.ua });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); p.errors = [];
  p.on('pageerror', e => p.errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') p.errors.push('console: ' + m.text()); });
  return p;
};
exports.sleep = ms => new Promise(r => setTimeout(r, ms));
