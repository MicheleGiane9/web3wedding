# web3wedding
**Conceito**
Essa ideia surgiu durante o bootcampo da SUI - Dezembro 2025

- Um casamento on-chain é um vínculo entre duas carteiras registrado em um contrato inteligente.

- A proposta não é bloquear o comportamento do usuário fora do contrato, mas criar incentivos claros para que fundos sejam usados dentro de uma conta controlada pelo protocolo.


**Regras**
Criação do Casamento

- Carteira A propõe casamento para carteira B
- Carteira B aceita a proposta
- O contrato cria um Marriage resource on-chain

**Restrições Financeiras**

Quando o casamento está Ativo:
- Transferências permitidas apenas entre os dois parceiros
- Ou para uma carteira conjunta controlada pelo contrato
- Qualquer outro destino é rejeitado


**Conta Controlada pelo Contrato (Smart Account)**

Após o casamento:
- O usuário deposita fundos em uma Marriage Account
- Optei por usar uma conta controlada pelo contrato porque Move não permite impedir transferências diretas da wallet do usuário.

**Descrição**
- **Projeto:** web3wedding — exemplo de contrato Move para gerenciamento de "casamento" (NFT de casamento + cofre/joint-vault) com frontend React/Vite para integração.

**Estrutura do repositório**
- **Contrato Move:** [wedding/sources/wedding.move](wedding/sources/wedding.move)
- **Configuração Move:** [wedding/Move.toml](wedding/Move.toml)
- **Build & artefatos:** [wedding/build](wedding/build)
- **Frontend (React + Vite):** [wedding/frontend](wedding/frontend)
- **Testes Move:** [wedding/tests/wedding_tests.move](wedding/tests/wedding_tests.move)

**Requisitos**
- **Node.js / npm:** para executar o frontend (versão 18+ recomendada).
- **Toolchain Move / Sui:** `move` CLI ou `sui` CLI para compilar e testar o pacote Move.

**Instalação & Execução**
- **Frontend (desenvolvimento):**
	- Entre na pasta do frontend: `cd wedding/frontend`
	- Instale dependências: `npm install`
	- Rode em dev: `npm run dev`
- **Frontend (build de produção):**
	- `npm run build` (na pasta `wedding/frontend`)
- **Contrato Move (compilar):**
	- Entre na pasta do pacote Move: `cd wedding`
	- Compile com a sua toolchain: `move build` (ou, se usar Sui CLI, `sui move build`).
- **Testes Move:**
	- Execute `move test` ou `sui move test` a partir da pasta `wedding` (dependendo da toolchain).

**Resumo do contrato (`wedding::wedding`)**
- **Estruturas principais:**
	- `MarriageNFT`: NFT que representa o casamento (contém `spouse1`, `spouse2`, `active`).
	- `MarriageVault`: cofre conjunto com `joint_wallet`, `balance` e flags de atividade.
- **Entradas públicas importantes:**
	- `create_marriage(spouse2)`: cria o NFT do casamento e o `MarriageVault` compartilhado.
	- `deposit(vault, coin)`: permite depositar SUI no vault.
	- `withdraw(vault, amount, to)`: saque autorizado somente para os cônjuges ou carteira conjunta.
	- `set_joint_wallet(vault, wallet)`: define uma carteira conjunta opcional.
	- `divorce(marriage, vault)`: marca casamento e vault como inativos.

**Onde ver o código**
- Código do contrato: [wedding/sources/wedding.move](wedding/sources/wedding.move)
- Frontend: [wedding/frontend](wedding/frontend)

**Contribuindo**

Projeto educacional desenvolvido durante o bootcamp da Sui.
Sugestões e feedbacks são bem-vindos via issues.

**OBS**

- O frontend ainda é simples e focado apenas na integração básica.
- O vínculo inicial entre carteiras foi feito diretamente via terminal para manter o contrato mais simples neste MVP.
- A prioridade deste repositório é o contrato Move e o modelo de segurança