# Dependency maintenance

This project uses a committed `package-lock.json` so local development and CI install the same dependency tree.

## Routine checks

Run these commands after dependency changes:

```bash
npm ci
npm audit
npm run lint
npm run typecheck
npm test
npm run build
```

The CI quality workflow separately runs `npm audit --omit=dev` to gate production dependencies.

## Applying security updates

For compatible dependency updates, run:

```bash
npm audit fix
npm audit
```

Review the resulting `package.json` and `package-lock.json` changes, then run the full validation commands above. Do not use `npm audit fix --force` as a routine remediation: it can introduce breaking major-version upgrades. If npm cannot resolve an advisory without a breaking change, investigate the affected dependency chain and plan a targeted upgrade instead.

Commit the updated lockfile with the dependency change. Avoid editing transitive package versions manually in the lockfile.
