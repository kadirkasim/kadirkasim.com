# kadirkasim.com

Headquarters of **Kadir Kasim**. English first. Next.js, TypeScript, Tailwind on a private VPS. Read [docs/multisite.md](docs/multisite.md) for C5-B routing and staging.

## Load context by task (do not dump all docs)

| Task | Read |
| --- | --- |
| Brand, tone, what not to invent | [docs/voice.md](docs/voice.md) |
| Facts, products, URLs | [docs/brief.md](docs/brief.md) |
| Website product analytics | [docs/analytics.md](docs/analytics.md) |
| Order of work | [TASKS.md](TASKS.md), [docs/roadmap.md](docs/roadmap.md) |
| New game/app or page copy | [docs/content-model.md](docs/content-model.md), then `content/` |
| Add a product end-to-end | `.cursor/skills/add-product/SKILL.md` |

Public copy lives in `content/`. Pages import it. Do not rewrite Kanvra/privacy in components.

## Hard rules

- No fake metrics. Website tasks do not include Instagram.
- Kanvra: on-device data; no ads, analytics, IAP. Paths stay `/apps/kanvra`, `/support`, `/privacy`.
- Google target is **Kadir Kasim**, not the word kadir.
- One stack. No WordPress. No second framework.
