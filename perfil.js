const CAMPOS = [
  "sexo",
  "idade",
  "peso",
  "altura",
  "atividade",
  "objetivo",
  "saude",
];
CAMPOS.forEach((id) => {
  if (dados.perfil?.[id]) $(id).value = dados.perfil[id];
});

function aba(nome) {
  ["diario", "painel", "perfil"].forEach((id) => {
    $(id).hidden = id !== nome;
    $("aba" + id[0].toUpperCase() + id.slice(1)).setAttribute(
      "aria-pressed",
      id === nome,
    );
  });
  if (nome === "painel") painel();
}
$("abaDiario").onclick = () => aba("diario");
$("abaPainel").onclick = () => aba("painel");
$("abaPerfil").onclick = () => aba("perfil");

function el(tag, texto) {
  const e = document.createElement(tag);
  e.textContent = texto;
  $("resultado").append(e);
  return e;
}

// Cardápio: arroz e frango são ajustados para chegar perto das calorias e proteína.
function cardapio(kcal, prot) {
  const food = (n) => BASE.find((a) => a[0] === n);
  const R = food("Arroz branco cozido"),
    F = food("Peito de frango grelhado");
  const almoco = [
    ["Feijão carioca cozido", 100],
    ["Alface", 50],
    ["Tomate", 80],
    ["Azeite de oliva", 8],
  ];
  const fixos = [
    ["Pão francês", 50],
    ["Ovo cozido", 100],
    ["Leite integral (ml)", 200],
    ["Banana prata", 80],
    ["Maçã", 130],
    ["Leite integral (ml)", 200],
    ...almoco,
    ...almoco,
  ];
  const soma = (i) =>
    fixos.reduce((t, [n, g]) => t + (food(n)[i] * g) / 100, 0);
  const k = kcal - soma(1),
    p = prot - soma(2);
  const det = R[1] * F[2] - F[1] * R[2];
  const lim = (v, min, max) =>
    Math.round(Math.min(max, Math.max(min, v)) / 10) * 10;
  const arroz = lim((((k * F[2] - F[1] * p) / det) * 100) / 2, 50, 400);
  const frango = lim((((R[1] * p - k * R[2]) / det) * 100) / 2, 60, 250);
  const prato = [[R[0], arroz], [F[0], frango], ...almoco];
  return [
    ["Café da manhã", fixos.slice(0, 4)],
    ["Almoço", prato],
    ["Lanche", fixos.slice(4, 6)],
    ["Jantar", prato],
  ];
}

$("calcular").onclick = () => {
  const v = Object.fromEntries(CAMPOS.map((id) => [id, $(id).value]));
  const idade = +v.idade,
    peso = +v.peso,
    altura = +v.altura;
  const r = $("resultado");
  r.hidden = false;
  r.replaceChildren();
  if (
    !(
      idade > 0 &&
      peso >= 30 &&
      peso <= 300 &&
      altura >= 120 &&
      altura <= 230
    ) ||
    !v.saude
  )
    return el(
      "p",
      "Preencha idade, peso, altura (em cm) e a pergunta sobre saúde.",
    );
  dados.perfil = v;
  salvar();
  if (idade < 18 || v.saude === "sim")
    return el(
      "p",
      "Nesse caso o app não calcula metas nem dieta. Procure um nutricionista ou médico, que pode montar um plano seguro para você.",
    );
  const imc = peso / (altura / 100) ** 2;
  const gordo = v.objetivo === "gordura";
  const perder = gordo || v.objetivo === "emagrecer";
  if (imc < (perder ? 20 : 18.5))
    return el(
      "p",
      "Para o seu peso e altura, o app não monta esse plano. Converse com um nutricionista ou médico.",
    );

  const tmb =
    10 * peso + 6.25 * altura - 5 * idade + (v.sexo === "m" ? 5 : -161);
  const gasto = tmb * v.atividade;
  const meta =
    Math.round(
      Math.max(tmb, gasto * (gordo ? 0.8 : perder ? 0.85 : 1.1)) / 10,
    ) * 10;
  const pesoRef = imc > 30 ? 25 * (altura / 100) ** 2 : peso;
  const prot = Math.round((gordo ? 2 : 1.6) * pesoRef);
  const gord = Math.round((meta * (gordo ? 0.25 : 0.28)) / 9);
  const carbo = Math.round((meta - prot * 4 - gord * 9) / 4);

  el("h2", `Meta: cerca de ${meta} kcal por dia`);
  el(
    "p",
    `Gasto estimado: ${Math.round(gasto)} kcal. Proteína ${prot} g, gordura ${gord} g, carbo ${carbo} g.`,
  );
  let tk = 0,
    tp = 0;
  el("h2", "Exemplo de um dia");
  cardapio(meta, prot).forEach(([nome, itens]) => {
    el("h3", nome);
    el(
      "p",
      itens
        .map(([n, g]) => {
          const a = BASE.find((x) => x[0] === n);
          tk += (a[1] * g) / 100;
          tp += (a[2] * g) / 100;
          return `${n}: ${g} g`;
        })
        .join("; "),
    );
  });
  el(
    "p",
    `Este cardápio soma cerca de ${Math.round(tk)} kcal e ${Math.round(tp)} g de proteína.`,
  );
  el(
    "p",
    "Varie frutas, legumes e verduras e troque frango por peixe, carne ou leguminosas. É uma estimativa: acompanhe o peso por 2 a 3 semanas e, se possível, confirme com um nutricionista." +
      (gordo
        ? " Para perder gordura preservando músculo, faça também treino de força."
        : perder
          ? ""
          : " Para ganhar músculo, o treino de força é essencial."),
  );
  el("button", "Usar como meta do diário").onclick = () => {
    dados.meta = meta;
    salvar();
    desenhar();
    aba("diario");
  };
};
