# Revisão final: erro interno na busca de alimentos

- `usda-food-data-central.provider.ts`: `readApiKey` agora retorna chave opcional (`get` em vez de `getOrThrow`). O `search` já encerra com `[]` quando não há chave, evitando exceção e o 500 sem tentar acessar o USDA; com chave, mantém o fluxo de busca e autenticação.
- `usda-food-data-central.provider.spec.ts`: teste novo cobre configuração sem `USDA_API_KEY`, garantindo retorno vazio e ausência de chamada a `fetch`. Os testes existentes com chave continuam cobrindo requisição, cabeçalho e erros HTTP.
- Validação: teste direcionado passou (18/18); `git diff --check` sem problemas. O repositório evita operações de persistência para lista vazia.
- Ressalva: nenhuma identificada nesta revisão.
