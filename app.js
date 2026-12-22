const $ = id => document.getElementById(id);
const CHAVE = 'meuPrato';

// [nome, kcal, proteína, carbo, gordura] por 100 g. Valores aproximados: confira na tabela TACO.
const BASE = [
  ['Arroz branco cozido',128,2.5,28,0.2], ['Arroz integral cozido',124,2.6,26,1],
  ['Feijão carioca cozido',76,4.8,14,0.5], ['Feijão preto cozido',77,4.5,14,0.5],
  ['Peito de frango grelhado',159,32,0,2.5], ['Patinho grelhado',219,36,0,7],
  ['Ovo cozido',146,13,0.6,9.5], ['Batata cozida',52,1.2,12,0],
  ['Mandioca cozida',125,0.6,30,0.3], ['Banana prata',98,1.3,26,0.1],
  ['Maçã',56,0.3,15,0], ['Pão francês',300,8,59,3],
  ['Leite integral (ml)',61,2.9,4.3,3.2], ['Alface',11,1.3,1.7,0.2],
  ['Tomate',15,1.1,3,0.2], ['Azeite de oliva',884,0,0,100]
];

let dados = { meta: 2000, alimentos: [], dias: {} };
try { dados = { ...dados, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch {}

const hoje = new Date();
$('data').value = new Date(hoje - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const todos = () => [...BASE, ...dados.alimentos];
const aviso = texto => $('aviso').textContent = texto;

function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); }
  catch { aviso('Não foi possível salvar neste navegador. Baixe um backup.'); }
}

function desenhar() {
  const itens = dados.dias[$('data').value] || [];
  const soma = k => itens.reduce((t, i) => t + i[k], 0);
  const kcal = Math.round(soma('kcal'));
  const falta = Math.round(dados.meta - kcal);

  $('total').textContent = kcal;
  $('meta').value = dados.meta;
  $('prato').style.setProperty('--p', Math.min(100, kcal / dados.meta * 100));
  $('restante').textContent = falta >= 0 ? `Faltam ${falta} kcal para a meta` : `${-falta} kcal acima da meta`;
  $('macros').textContent = `Proteína ${soma('p').toFixed(1)} g, carbo ${soma('c').toFixed(1)} g, gordura ${soma('g').toFixed(1)} g`;

  $('lista').replaceChildren(...todos().map(a => new Option(a[0])));
  $('itens').replaceChildren(...itens.map((item, n) => {
    const li = document.createElement('li');
    const texto = document.createElement('span');
    texto.textContent = `${item.nome}, ${item.gramas} g: ${Math.round(item.kcal)} kcal`;
    const botao = document.createElement('button');
    botao.textContent = 'Remover';
    botao.onclick = () => { itens.splice(n, 1); salvar(); desenhar(); };
    li.append(texto, botao);
    return li;
  }));
  if (!itens.length) $('itens').textContent = 'Nada registrado neste dia. Adicione o primeiro alimento acima.';
}

$('adicionar').onclick = () => {
  const nome = $('alimento').value.trim().toLowerCase();
  const a = todos().find(x => x[0].toLowerCase() === nome);
  const gramas = Number($('gramas').value);
  if (!a) return aviso('Alimento não encontrado. Escolha da lista ou cadastre abaixo.');
  if (!(gramas > 0)) return aviso('Informe a quantidade em gramas.');
  const [n, kcal, p, c, g] = a, f = gramas / 100;
  (dados.dias[$('data').value] ||= []).push({ nome: n, gramas, kcal: kcal * f, p: p * f, c: c * f, g: g * f });
  $('alimento').value = '';
  aviso(`${n} adicionado.`);
  salvar(); desenhar();
};

$('cadastrar').onclick = () => {
  const nome = $('nNome').value.trim();
  if (!nome || $('nKcal').value === '') return aviso('Preencha pelo menos nome e kcal.');
  dados.alimentos.push([nome, ...['nKcal', 'nP', 'nC', 'nG'].map(id => Number($(id).value))]);
  ['nNome', 'nKcal', 'nP', 'nC', 'nG'].forEach(id => $(id).value = '');
  $('alimento').value = nome;
  aviso(`${nome} cadastrado.`);
  salvar(); desenhar();
};

$('meta').onchange = () => {
  dados.meta = Number($('meta').value) || dados.meta;
  salvar(); desenhar();
};
$('data').onchange = desenhar;

$('exportar').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }));
  link.download = 'meu-prato.json';
  link.click();
  URL.revokeObjectURL(link.href);
};

$('importar').onchange = async e => {
  try {
    const novo = JSON.parse(await e.target.files[0].text());
    if (!novo.dias || !Array.isArray(novo.alimentos)) throw new Error();
    dados = novo;
    salvar(); desenhar();
    aviso('Backup restaurado.');
  } catch { aviso('Esse arquivo não é um backup válido do Meu Prato.'); }
  e.target.value = '';
};

desenhar();
