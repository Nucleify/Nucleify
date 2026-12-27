export function fallbackEstimateHtml(): string {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Indicative estimate {{ quote_ref }}</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;color:#111;line-height:1.6}h1{font-size:22px}table{border-collapse:collapse;width:100%}td{border-bottom:1px solid #ddd;padding:8px 4px}td:first-child{color:#555;width:40%}</style></head>
<body><h1>Indicative estimate {{ quote_ref }}</h1><p>Prepared for {{ name }} {{ company }} on {{ date }}.</p>
<table><tr><td>Migration</td><td>{{ source }} to {{ target }}</td></tr><tr><td>Size</td><td>{{ size }}</td></tr><tr><td>Indicative price</td><td>{{ price }}</td></tr><tr><td>Indicative timeline</td><td>{{ time }}</td></tr><tr><td>Scope</td><td>{{ scope }}</td></tr><tr><td>Routes</td><td>{{ routes }}</td></tr></table>
<p>{{ note }}</p><p>All ranges are indicative and confirmed after a short repo outline.</p></body></html>`
}
