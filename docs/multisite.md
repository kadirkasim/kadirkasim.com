# C5-B · One Next.js build, separate sites

The staging package contains three site layouts. The live origin stays on the previous release until a separate deployment. Websites never implement the games’ APIs.

| Site | Allowed hosts | Product pages |
|---|---|---|
| kadirkasim | kadirkasim.com and private loopback | Existing portfolio, Kanvra and legacy game links |
| wodue | wodue.kadirkasim.com, wodue-staging.kadirkasim.com | /, /support, /privacy, /delete-account |
| solitaire-friends | solitaire.kadirkasim.com, solitaire-staging.kadirkasim.com | /, /support, /privacy, /terms |

- Set WEB_STAGE=staging and WEB_PRODUCTS=wodue,solitaire-friends for private previews. The default product set is empty. To test one site, specify only its ID. Only WEB_STAGE=production allows indexing on the matching public names. Do not set production mode on the preview service.
- Start from src/sites/registry.ts. Register an exact host pair, allowed paths, icon and share color. Supply a home page and document renderer under src/sites/<id>. Wire them in src/app/page.tsx and src/app/[section]/page.tsx. Keep per-game content in content/ and images in public/media/<id>. Use explicit links and keep product navigation within its host. Only use confirmed store URLs.
- Main site components are preserved in src/sites/kadirkasim and src/components. Shared product layout, metadata and typography live in src/sites/shared. Product pages do not initialize the portfolio analytics provider.
- Only POST /api/locale accepts writes. Query language overrides a host-only locale cookie. Product pages then fall back to the first browser language or English. Never share cookies via Domain. No shared public caching of language-dependent pages. All hosts use their own sitemap, robots and social image.
- The four files in content/solitaire-friends/legal are an exact snapshot of Server/products/solitaire-friends/web/legal/content from C5-A. Compare before each build. Keep C5-A static hosting active while validating the replacement. The linked documents cover iOS 2.2 only.
- WoDue privacy wording is inherited from the existing public site. It still mentions beta purchases and describes authentication. Have the game owner review it against the active release before C5-D. Confirm the account-deletion path on a device.
- At ingress, allowlist only website paths. Strip credentials before web dispatch. Keep gameplay, provider notifications, invitations, admin and unknown requests on their existing rules, even if the website is disabled. Deny access to the web service from the public network. For an independent site cutover, control the specific edge handler first. Changing the shared container environment recreates that service.

## Checks

Use Node 22 and the lockfile. The Docker build targets linux/amd64. Run the checks only against a private loopback listener. These tests use actual Host headers, make no external game requests and expect staging indexing restrictions.

```sh
npm ci
npx tsc --noEmit --incremental false
docker buildx build --platform linux/amd64 --load -t kadirkasim-web:preview .
docker run --rm --platform linux/amd64 -p 127.0.0.1:15320:3000 -e WEB_STAGE=staging -e WEB_PRODUCTS=wodue,solitaire-friends kadirkasim-web:preview
# From a second shell
python3 -B tests/sites.py 15320
```

Run with only solitaire-friends and test with --disabled wodue, then reverse the selection and test with --disabled solitaire. The --gateway suite is only for Server/products/kadirkasim/staging/tests/Caddyfile.preview. Its 418 responses are test markers, never public responses. Run the main-site compatibility suite independently.
