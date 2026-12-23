const key = new URLSearchParams(location.hash.slice(1)).get('shareCampaign');
const statusLine = document.querySelector('#status');
const card = document.querySelector('article');
const link = document.querySelector('a');
const output = document.querySelector('output');
const backend = new URL('https://script.google.com/a/macros/syspex.com/s/AKfycbz9KQvAjQjjQyrY6kKsuf3hWVmi9FSV3ynWzE5wkfkQmDhQzfqjzrXBa4719ffUcA0s/exec');
if (!key || key.length > 300) {
  statusLine.textContent = 'Open your staging test link to preview a post.';
} else {
backend.searchParams.set('shareCampaign', key);
link.href = backend.href;
link.hidden = false;
const nonce = crypto.randomUUID().replaceAll('-', '');
backend.searchParams.set('phonePreview', nonce);
backend.searchParams.set('previewHost', 'github');
const frame = document.createElement('iframe');
frame.hidden = true;
const timeout = setTimeout(() => {
  frame.remove();
  statusLine.textContent = 'Open the staging Hub to check your access.';
}, 20000);
window.addEventListener('message', function receive(event) {
  const data = event.data;
  if (!/^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/.test(event.origin) ||
      !frame.isConnected || data?.nonce !== nonce || data.key !== key) return;
  clearTimeout(timeout);
  window.removeEventListener('message', receive);
  frame.remove();
  document.querySelector('strong').textContent = data.brand;
  document.querySelector('h2').textContent = data.title;
  document.querySelector('#digestPostCaption').textContent = data.caption;
  statusLine.hidden = true;
  card.hidden = false;
  requestAnimationFrame(() => {
    const paint = performance.getEntriesByName('first-contentful-paint')[0];
    output.textContent = 'Frame ' + Math.round(paint?.startTime || 0) + ' ms · Post ' +
      Math.round(performance.now()) + ' ms';
  });
});
window.addEventListener('pagehide', () => { card.replaceChildren(); card.hidden = true; });
window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
frame.src = backend.href;
document.body.append(frame);

}
