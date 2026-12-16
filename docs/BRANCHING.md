# Fluxo de branches

```
main -> develop -> feat/*   (feature nasce de develop)
feat/* -> develop           (PR de feature para develop)
develop -> main             (release; main so aceita de develop)
```

- `main`: estável, protegida (PR + review + checks).
- `develop`: integração.
- `feat/*`, `fix/*`, `docs/*`, `ci/*`: criadas a partir de `develop`.

## Versionamento

SemVer via tags `vMAJOR.MINOR.PATCH`. O workflow `Release` compila, testa e
publica o pacote no GitHub Releases.
