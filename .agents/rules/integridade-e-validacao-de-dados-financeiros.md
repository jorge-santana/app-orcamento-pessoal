---
trigger: always_on
---

Toda lógica que envolva valores monetários deve:
- Usar `Decimal` (Python) ou `big.js` / `decimal.js` (JS/TS) em vez de `float` ou `number` nativo para evitar erros de arredondamento em cálculos financeiros.
- Na interface (entrada do usuário), permitir que o usuário informe valores absolutos (positivos) para transações de despesa. O sistema é responsável por converter internamente e armazenar o valor da despesa como negativo na camada de persistência.
- Validar e rejeitar valores negativos inseridos pelo usuário no formulário de transações.
- Nunca exibir valores financeiros sem formatação de moeda (ex: `R$ 1.250,00`), respeitando o locale `pt-BR`.
- Incluir testes unitários para qualquer função de cálculo (saldo, total de categoria, projeção mensal).