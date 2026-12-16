# Revisão final: fallback da URL USDA

- **Mudanças:** a constante compartilhada agora define `https://api.nal.usda.gov/fdc/v1/foods/search`; o provider usa `USDA_FOOD_SEARCH_URL` somente quando configurada e recorre à constante quando ausente ou vazia. O `.env.example` documenta a variável como opcional e informa o padrão.
- **Razão:** a busca USDA continua dependente de `USDA_API_KEY`; quando ela existe sem `USDA_FOOD_SEARCH_URL`, o provider não lança exceção e usa a URL oficial por padrão. Uma URL não vazia existente continua sendo usada diretamente pelo `URL(...)`, portanto overrides configurados são preservados.
- **Validações:** o teste direcionado passou com 20/20 testes, incluindo casos sem override de URL e com URL customizada. `pnpm lint`, `pnpm typecheck` e `git diff --check` passaram.
- **Ressalvas:** nenhuma identificada. A documentação está adequada no `.env.example`; não há outra documentação específica do ambiente encontrada.
