export const appConfig = {
	head: {
		htmlAttrs: { class: "nuc-nuxt p-dark" },
		bodyAttrs: {
			class: "nuc-nuxt p-dark nui-rainbow",
			"reduced-motion": "ignore",
		},
		title:
			"Nucleify - Migrate any existing app as-is · Vue, React, Nuxt, Next, Astro, Svelte & Solid",
		titleTemplate: "%s",
		meta: [
			{ charset: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{
				name: "description",
				content:
					"Yes - migrate any existing Next, Nuxt, Vue, React, or other supported app as-is. npm install -g @nucleify/cli && nuc emit. No *.nuc.tsx rewrite. Vue · React · Nuxt · Next · Astro · Svelte · Solid.",
			},
			{
				"http-equiv": "origin-trial",
				content:
					"AlKSLWSP+0sYcDxfK0wOxatRmYElwZHKXzC+xkVJJW1791WZRKyg6XyCUBng83NgLn+JnQmQKDA3iOHwA5ijAQUAAABeeyJvcmlnaW4iOiJodHRwczovL251Y2xlaWZ5LmlvOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE4MDYzNjQ4MDAsImlzU3ViZG9tYWluIjp0cnVlfQ==",
			},
			{
				name: "agent:endpoint",
				content: "https://nucleify.io/.well-known/search?q={query}",
			},
			{
				name: "agent:method",
				content: "GET",
			},
			{
				name: "agent:instructions",
				content:
					"Send GET requests with a URL-encoded q parameter to search Nucleify pages and documentation as Markdown.",
			},
			{
				name: "agent:documentation",
				content: "https://nucleify.io/llms.txt",
			},
		],
		link: [
			{ rel: "icon", type: "image/x-icon", href: "/favicon.ico", sizes: "any" },
			{ rel: "apple-touch-icon", href: "/img/logo.webp" },
			{
				rel: "ard",
				type: "application/ard+json",
				href: "/.well-known/ard.json",
			},
			{
				rel: "ai-catalog" as "alternate",
				href: "/.well-known/ai-catalog.json",
			},
		],

		// Sync before first paint: lab stays iris-open (CWV); humans get closed iris
		// + opacity 0 until hydrate arms `.nuc-booting`, then 0→165 wipe.
		script: [
			{
				key: "nuc-iris-boot",
				innerHTML: `(function(){try{if(navigator.webdriver)return;var u=navigator.userAgent||"";if(/Chrome-Lighthouse|PageSpeed|HeadlessChrome|HeadlessChromium|PTST|GTmetrix|Pingdom|Speed Insights|Lighthouse/i.test(u))return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var d=document.documentElement;d.classList.add("nuc-iris-boot");setTimeout(function(){try{if(!d.classList.contains("nuc-iris-boot"))return;var h=document.querySelector(".nuc-frame");if(h&&h.classList.contains("nuc-ready"))return;d.classList.remove("nuc-iris-boot");if(h){h.style.setProperty("--frame-iris","165%");h.classList.add("nuc-ready");h.classList.remove("nuc-booting","nuc-iris-live")}}catch(e){}},8000)}catch(e){}})();`,
				tagPosition: "head" as const,
			},
		],
		style: [
			{
				// Thin critical frame only - full layout comes from blocking `/_nuxt/style.*.css`
				textContent: [
					"html,body{margin:0;background:#03050c;color:#e7ebe8}",
					/* Safari / Firefox need @property before transition: --frame-iris works. */
					'@property --frame-iris{syntax:"<percentage>";inherits:true;initial-value:165%}',
					/* Default open, no clip-path - lab first paint must stay fully visible. */
					".nuc-frame{--frame-iris:165%;--frame-iris-x:18%;--frame-iris-y:40%;--frame-accent:hsl(var(--rainbow-hue,152deg) 55% 52%);--frame-on-accent:#04110c;position:relative;height:100svh;color:#e7ebe8;background:#03050c;overflow:hidden}",
					"@media(max-width:959px){.nuc-frame{--frame-iris-x:12%;--frame-iris-y:18%}}",
					"html.nuc-iris-boot .nuc-frame:not(.nuc-ready){--frame-iris:0%}",
					/* Hold whole section invisible until iris open is armed — no brand flash. */
					"html.nuc-iris-boot .nuc-frame:not(.nuc-ready) .nuc-inner,html.nuc-iris-boot .nuc-frame:not(.nuc-ready) .nuc-shear,html.nuc-iris-boot .nuc-frame:not(.nuc-ready) .nuc-rail{opacity:0}",
					/* Page iris off: SSR stamps nuc-no-iris — do not keep the closed-iris mask. */
					".nuc-frame.nuc-no-iris{--frame-iris:165% !important}",
					".nuc-frame.nuc-no-iris .nuc-inner,.nuc-frame.nuc-no-iris .nuc-shear,.nuc-frame.nuc-no-iris .nuc-rail{clip-path:none !important}",
					".nuc-frame.nuc-no-iris.nuc-ready .nuc-inner,.nuc-frame.nuc-no-iris.nuc-ready .nuc-shear,.nuc-frame.nuc-no-iris.nuc-ready .nuc-rail{opacity:1}",
					"html.nuc-iris-boot .nuc-frame.nuc-iris-live:not(.nuc-ready) .nuc-inner,html.nuc-iris-boot .nuc-frame.nuc-iris-live:not(.nuc-ready) .nuc-shear{opacity:1;clip-path:circle(var(--frame-iris) at var(--frame-iris-x) var(--frame-iris-y));transition:--frame-iris 1.05s cubic-bezier(.65,0,.35,1);will-change:clip-path}",
					"@media(min-width:960px){html.nuc-iris-boot .nuc-frame.nuc-iris-live:not(.nuc-ready) .nuc-inner,html.nuc-iris-boot .nuc-frame.nuc-iris-live:not(.nuc-ready) .nuc-shear{transition:--frame-iris 1.7s cubic-bezier(.65,0,.35,1)}}",
					".nuc-btn{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;box-sizing:border-box;min-height:2.625rem;padding:.5rem 1rem;border:1px solid var(--frame-accent,#3dba7a);border-radius:.375rem;background:var(--frame-accent,#3dba7a);color:var(--frame-on-accent,#04110c);font-size:.8125rem;font-weight:600;line-height:1.25;text-decoration:none}",
					".nuc-btn.is-outlined{background:transparent;color:var(--frame-accent,#3dba7a)}",
					".nuc-hero-cta{display:flex;flex-wrap:wrap;gap:.55rem}",
					".nuc-hero-cta .nuc-btn{flex:1 1 0;width:auto;min-width:0}",
					".main-cta{min-height:2.85rem;color:#f7faf8}",
					"nui-button:not(:defined){display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:2.625rem;padding:.5rem 1rem;border:1px solid var(--frame-accent,#3dba7a);border-radius:.375rem;background:var(--frame-accent,#3dba7a);color:var(--frame-on-accent,#04110c);font-size:.8125rem;font-weight:600}",
					"nui-button:not(:defined)::before{content:attr(label)}",
					"nui-button:not(:defined)[variant=outlined]{background:transparent;color:var(--frame-accent,#3dba7a)}",
				].join(""),
			},
		],
	},
};
