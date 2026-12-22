const kg = (n) =>
  n.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " kg";
const dataBR = (d) => d.split("-").reverse().join("/");
const novo = (tag, props) => Object.assign(document.createElement(tag), props);
const totalDia = (d, k) => (dados.dias[d] || []).reduce((t, i) => t + i[k], 0);

// Gráfico de linha em SVG. pontos: [[data, valor]], em ordem de data.
function grafico(alvo, pontos, titulo) {
  pontos = pontos.filter(([d]) => /^\d{4}-\d{2}-\d{2}$/.test(d));
  if (pontos.length < 2) {
    $(alvo).replaceChildren(
      novo("p", {
        textContent: `O gráfico de ${titulo} aparece com pelo menos 2 dias registrados.`,
      }),
    );
    return;
  }
  const tempos = pontos.map(([d]) => Date.parse(d)),
    valores = pontos.map((p) => Number(p[1]));
  const min = Math.min(...valores),
    max = Math.max(...valores);
  const x = (t) => 15 + ((t - tempos[0]) / (tempos.at(-1) - tempos[0])) * 290;
  const y = (v) => (max === min ? 75 : 120 - ((v - min) / (max - min)) * 90);
  const num = (v) => (Math.round(v * 10) / 10).toLocaleString("pt-BR");
  const xy = valores.map((v, i) => [x(tempos[i]).toFixed(1), y(v).toFixed(1)]);
  $(alvo).innerHTML =
    `<svg class="grafico" viewBox="0 0 320 155" role="img" aria-label="Gráfico de ${titulo}">
    <text x="15" y="14">${titulo}: mín. ${num(min)}, máx. ${num(max)}</text>
    <polyline points="${xy.join(" ")}"/>
    ${xy.map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="4"><title>${dataBR(pontos[i][0])}: ${num(valores[i])}</title></circle>`).join("")}
    <text x="15" y="145">${dataBR(pontos[0][0]).slice(0, 5)}</text>
    <text x="305" y="145" text-anchor="end">${dataBR(pontos.at(-1)[0]).slice(0, 5)}</text></svg>`;
}

function painel() {
  const dia = $("data").value;
  dados.pesos ||= {};

  const itens = dados.dias[dia] || [];
  const kcal = Math.round(totalDia(dia, "kcal"));
  let texto = ["Nada registrado neste dia ainda."];
  if (itens.length) {
    const dif = kcal - dados.meta;
    const situacao =
      Math.abs(dif) <= dados.meta * 0.1
        ? "Você ficou perto da sua meta."
        : dif < 0
          ? `Até agora faltam ${-dif} kcal. Se o dia já acabou, confira se anotou tudo.`
          : `Ficou ${dif} kcal acima. Um dia isolado não define o progresso.`;
    texto = [
      `${kcal} de ${dados.meta} kcal em ${itens.length} registro(s).`,
      situacao,
      `Proteína ${Math.round(totalDia(dia, "p"))} g, carbo ${Math.round(totalDia(dia, "c"))} g, gordura ${Math.round(totalDia(dia, "g"))} g.`,
    ];
  }
  $("relatorio").replaceChildren(
    ...texto.map((t) => novo("p", { textContent: t })),
  );

  const dias = [...Array(7)].map((_, i) => {
    const d = new Date(dia + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() - 6 + i);
    return d.toISOString().slice(0, 10);
  });
  const comRegistro = dias.filter((d) => dados.dias[d]?.length);
  const media =
    comRegistro.reduce((t, d) => t + totalDia(d, "kcal"), 0) /
    (comRegistro.length || 1);
  $("semana").replaceChildren(
    novo("p", {
      textContent: comRegistro.length
        ? `Média de ${Math.round(media)} kcal em ${comRegistro.length} dia(s) com registro.`
        : "Sem registros nesse período.",
    }),
    ...dias.flatMap((d) => [
      novo("span", {
        textContent: `${dataBR(d).slice(0, 5)}: ${Math.round(totalDia(d, "kcal"))} kcal`,
      }),
      novo("progress", { max: dados.meta, value: totalDia(d, "kcal") }),
    ]),
  );

  grafico(
    "graficoKcal",
    comRegistro.map((d) => [d, totalDia(d, "kcal")]),
    "calorias (kcal)",
  );
  const datas = Object.keys(dados.pesos).sort();
  grafico(
    "graficoPeso",
    datas.map((d) => [d, dados.pesos[d]]),
    "peso (kg)",
  );
  let msg = "Salve seu peso para começar a acompanhar.";
  if (datas.length === 1) msg = "Primeiro peso salvo. No próximo eu comparo.";
  if (datas.length > 1) {
    const atual = dados.pesos[datas.at(-1)];
    const comparar = (d) => {
      const x = Math.round((atual - dados.pesos[d]) * 10) / 10;
      return x === 0
        ? `sem mudança desde ${dataBR(d)}`
        : `${x > 0 ? "+" : "−"}${kg(Math.abs(x))} desde ${dataBR(d)}`;
    };
    msg = `Comparado ao anterior: ${comparar(datas.at(-2))}. No total: ${comparar(datas[0])}.`;
  }
  $("progresso").textContent = msg;
  $("pesos").replaceChildren(
    ...datas.reverse().map((d) => {
      const li = novo("li", {});
      const apagar = novo("button", {
        textContent: "Remover",
        onclick: () => {
          delete dados.pesos[d];
          salvar();
          painel();
        },
      });
      li.append(
        novo("span", { textContent: `${dataBR(d)}: ${kg(dados.pesos[d])}` }),
        apagar,
      );
      return li;
    }),
  );
}

$("salvarPeso").onclick = () => {
  const peso = Number($("novoPeso").value);
  if (!(peso >= 30 && peso <= 300) || !$("data").value)
    return ($("progresso").textContent =
      "Informe um peso entre 30 e 300 kg e uma data.");
  (dados.pesos ||= {})[$("data").value] = peso;
  const ultimo = Object.keys(dados.pesos).sort().at(-1);
  $("peso").value = dados.pesos[ultimo];
  if (dados.perfil) dados.perfil.peso = String(dados.pesos[ultimo]);
  $("novoPeso").value = "";
  salvar();
  painel();
};
$("data").addEventListener("change", painel);
