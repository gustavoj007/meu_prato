# Meu Prato

App web de uso pessoal para registrar alimentação, calcular metas e acompanhar o peso. Funciona no navegador do celular e do computador.

## Funcionalidades

- **Diário:** busca de alimentos por parte do nome (sem diferenciar maiúsculas e acentos), quantidade em gramas, calorias e macros do dia, cadastro pelo rótulo.
- **Painel:** relatório do dia, resumo de 7 dias, gráficos de linha (calorias e peso) e histórico de peso.
- **Meu perfil:** meta de calorias e macros, exemplo de cardápio e três objetivos.
- **Backup:** baixar e restaurar os dados em um arquivo `.json`.

## Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML5 | Estrutura da página |
| CSS3 (variáveis, grid, flexbox, media queries) | Visual responsivo bege e branco |
| JavaScript puro, sem frameworks | Lógica do app |
| `localStorage` + JSON | Armazenamento no navegador, sem servidor |
| SVG | Gráficos de linha |
| Google Fonts (Fraunces e Figtree) | Tipografia |
| Content Security Policy | Restringe de onde a página carrega recursos |
| Git e GitHub Pages | Versionamento e hospedagem gratuita |

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Telas e abas |
| `style.css` | Estilos |
| `taco.js` | 591 alimentos da TACO |
| `app.js` | Diário, busca, cadastro e backup |
| `perfil.js` | Cálculo das metas e cardápio |
| `painel.js` | Relatórios, peso e gráficos |

A ordem de carregamento no `index.html` importa: `taco.js`, `app.js`, `perfil.js`, `painel.js`.

## Como publicar

1. Envie todos os arquivos para a raiz do repositório.
2. Em **Settings > Pages**, escolha **Deploy from a branch**, `main`, `/ (root)`.
3. Abra o endereço informado pelo GitHub.

Para enviar alterações depois:

```bash
git add .
git commit -m "Descreva a mudança"
git push origin main
```

O aviso `LF will be replaced by CRLF` no Windows é só sobre quebras de linha e não impede o envio.

**No celular:** abra o endereço do site e use "Adicionar à tela inicial" (Android) ou "Adicionar à Tela de Início" (iPhone).

## Segurança

O `index.html` tem uma Content Security Policy que aceita scripts apenas do próprio site e libera os estilos e as fontes do Google Fonts.

- Ative a verificação em duas etapas no GitHub.
- Não envie o backup `meu-prato.json` ao repositório nem coloque senhas ou chaves de API no código.
- Restaure apenas backups seus. O app confere só o formato básico do arquivo.
- Os dados no navegador não são criptografados.
- Sites no mesmo endereço `usuario.github.io` compartilham o `localStorage`.

Foi feita uma revisão do código, não um teste de invasão.

## Dados

Tudo fica na chave `meuPrato` do `localStorage`:

```json
{
  "meta": 2000,
  "alimentos": [["Nome", 100, 10, 10, 2]],
  "dias": { "2026-12-22": [{ "nome": "...", "gramas": 100, "kcal": 128, "p": 2.5, "c": 28, "g": 0.2 }] },
  "pesos": { "2026-12-22": 70.5 },
  "perfil": { "idade": "30" }
}
```

Os dados não sincronizam entre aparelhos e são apagados se você limpar o navegador. Faça backup com frequência, principalmente antes de mudar o endereço do site.

## Cálculos

**Gasto em repouso (Mifflin-St Jeor):**

- Homens: `10 × peso + 6,25 × altura − 5 × idade + 5`
- Mulheres: `10 × peso + 6,25 × altura − 5 × idade − 161`

(peso em kg, altura em cm, idade em anos)

**Gasto diário:** repouso × fator de atividade (1,2; 1,375; 1,55 ou 1,725).

| Objetivo | Calorias | Proteína | Gordura |
|---|---|---|---|
| Emagrecer | gasto × 0,85 | 1,6 g/kg | 28% |
| Perder gordura | gasto × 0,80 | 2,0 g/kg | 25% |
| Ganhar massa | gasto × 1,10 | 1,6 g/kg | 28% |

- A meta nunca fica abaixo do gasto em repouso.
- Com IMC acima de 30, a proteína usa o peso correspondente a IMC 25.
- O carboidrato completa as calorias restantes.
- O cardápio ajusta arroz e frango dentro de limites de porção, por isso pode diferir da meta.

## Limites de segurança

O app não gera plano para menores de 18 anos, gestantes, quem amamenta, tem doença ou já teve transtorno alimentar. Também não gera com IMC abaixo de 20 (emagrecer ou perder gordura) ou abaixo de 18,5 (ganhar massa).

## Fontes

1. Frankenfield D, Roth-Yousey L, Compher C. Comparação de equações de gasto em repouso. *J Am Diet Assoc*, 2005;105(5):775-789. https://doi.org/10.1016/j.jada.2005.02.005
2. Estudo de validação das equações em 337 adultos. *Clin Nutr*, 2013;32(6):976-982. https://pubmed.ncbi.nlm.nih.gov/23631843/
3. Jäger R et al. Posicionamento da International Society of Sports Nutrition sobre proteína e exercício. *J Int Soc Sports Nutr*, 2017. https://doi.org/10.1186/s12970-017-0177-8
4. TACO, Tabela Brasileira de Composição de Alimentos, 4ª edição. NEPA/UNICAMP, 2011. Reprodução permitida com citação da fonte.
5. Dados da TACO estruturados: https://github.com/raulfdm/taco-api (licença MIT, Copyright 2022 Raul de Melo).

### O que não vem dessas fontes

- Os fatores de atividade são valores de uso comum, não verificados nesta pesquisa.
- Os percentuais de déficit, superávit e gordura, os limites de IMC e os de porção são escolhas práticas do projeto.
- Os 16 alimentos básicos no início do `app.js` têm valores aproximados, informados sem conferência com a TACO.
- O cardápio é um exemplo criado para o app, não uma prescrição.

## Limitações

- Não há análise de refeição por foto.
- As fórmulas são estimativas e podem errar para uma pessoa específica.
- No desenvolvimento, só a sintaxe do JavaScript foi verificada, em parte das alterações. Teste cada função no navegador.
- Não substitui nutricionista ou médico.