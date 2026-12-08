# Changesets

Cada paquete de este monorepo versiona de forma independiente (semver por paquete).

Al hacer un cambio que deba publicarse, correr:

```bash
pnpm changeset
```

y seguir el prompt para elegir los paquetes afectados y el tipo de bump (patch/minor/major).
Después, **en el mismo PR**, aplicar la versión y commitear el resultado:

```bash
pnpm changeset version
```

El workflow Release solo publica lo que ya trae versión nueva en `package.json`; no puede hacer
push a `main`, así que la versión no se sube después del merge. CI falla si un PR deja un
changeset sin aplicar en esta carpeta.

Ver la documentación completa en https://github.com/changesets/changesets
