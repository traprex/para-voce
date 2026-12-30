// Os bilhetes aparecem nesta ordem. A declaração final fica no index.html.
const bilhetes = [
    ["Meu amor…", "Mais um ano chegando ao fim, e olha só a gente aqui, juntinho. Fiquei pensando em tudo que a gente viveu."],
    ["Sabe o que eu amo?", "Acontece uma coisa boba no meu dia e a primeira coisa que eu penso é “preciso contar pra ela”. Até quando você tá longe, eu converso com você."],
    ["Nos dias difíceis…", "Às vezes, minha cabeça vai a mil. Aí você me abraça e, por um instante, fica tudo quietinho."],
    ["Eu escolheria você.", "Pra segurar minha mão na hora da virada e pra dividir comigo cada segunda-feira comum que vier depois."],
    ["Só mais um toque…", "Queria te dar uma flor que você pudesse ver nascer de novo sempre que sentisse saudade de mim."]
];

const pegar = id => document.getElementById(id);
const musica = pegar("musica");
const som = pegar("som");
const rosa = pegar("rosa");
const carta = pegar("carta");
const coracao = pegar("coracao");
const frase = pegar("frase");
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
let posicao = 0;
let trocando = false;
let esperaRosa;

// Pontos luminosos no fundo. Eles não interceptam os toques.
for (let i=0; i<65; i++) {
    const luz = document.createElement("i");
    const tamanho = 1 + Math.random()*2.3;
    luz.style.cssText = `width:${tamanho}px;height:${tamanho}px;
        top:${Math.random()*100}%;left:${Math.random()*100}%`;
    document.querySelector(".poeira").append(luz);
    if (!reduzir) {
        luz.animate([{opacity:0.15}, {opacity:0.95,transform:"translateY(-22px)"}],
            {duration:2200+Math.random()*4000, delay:-Math.random()*5000,
             direction:"alternate", iterations:Infinity});
    }
}

function animar(elemento, quadros, duracao) {
    if (reduzir) return Promise.resolve();
    return elemento.animate(quadros, {duration:duracao,easing:"ease-in-out"}).finished;
}

function entrar(elemento) {
    return animar(elemento,[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],520);
}

function sair(elemento) {
    return animar(elemento,[{opacity:1},{opacity:0}],230);
}

// O navegador só inicia a música após um gesto da pessoa.
function atualizarSom() {
    const acao = musica.paused ? "Tocar" : "Pausar";
    som.classList.toggle("pausado",musica.paused);
    som.setAttribute("aria-label",acao+" música");
    pegar("rotulo").textContent = acao;
}
musica.addEventListener("play",atualizarSom);
musica.addEventListener("pause",atualizarSom);
som.onclick = async () => {
    if (!musica.paused) musica.pause();
    else {
        try { await musica.play(); }
        catch { pegar("rotulo").textContent = "Tentar de novo"; }
    }
};

function mostrarBilhete() {
    const [titulo,texto] = bilhetes[posicao];
    frase.querySelector("h2").textContent = titulo;
    frase.querySelector("p").textContent = texto;
    const ultimo = posicao === bilhetes.length-1;
    coracao.setAttribute("aria-label", ultimo ? "Abrir a surpresa" : "Próxima mensagem");
    coracao.querySelector("span").textContent = ultimo ? "Abrir a surpresa" : "Toque no coração";
    const passos = document.querySelector(".passos");
    passos.replaceChildren();
    bilhetes.forEach((item,i)=>{
        const ponto = document.createElement("i");
        ponto.classList.toggle("lido",i<=posicao);
        ponto.classList.toggle("atual",i===posicao);
        passos.append(ponto);
    });
}

async function iniciar(comSom) {
    if (trocando) return;
    trocando = true;
    if (comSom) {
        try {
            // A introdução já foi cortada do próprio MP3.
            await musica.play();
        } catch {
            pegar("aviso").textContent = "O som não começou. Tente de novo ou continue sem música.";
            pegar("aviso").hidden = false;
            pegar("silencio").hidden = false;
            trocando=false;
            return;
        }
    }
    await sair(pegar("abertura"));
    pegar("abertura").hidden = true;
    mostrarBilhete();
    pegar("bilhete").hidden = false;
    som.hidden = false;
    atualizarSom();
    window.scrollTo(0,0);
    coracao.focus({preventScroll:true});
    await entrar(pegar("bilhete"));
    trocando=false;
}
pegar("play").onclick = () => iniciar(true);
pegar("silencio").onclick = () => iniciar(false);

function coracoes() {
    if (reduzir) return;
    const area = coracao.querySelector("svg").getBoundingClientRect();
    for (let i=0; i<14; i++) {
        const mini = document.createElement("span");
        mini.setAttribute("aria-hidden","true");
        mini.textContent="♥";
        mini.style.cssText=`position:fixed;pointer-events:none;z-index:3;
            left:${area.left+area.width/2}px;top:${area.top+area.height/2}px;
            font-size:${11+Math.random()*14}px;color:${i%2?"#ff6092":"#ffbed8"}`;
        document.body.append(mini);
        const x = Math.random()*244-122;
        const y = -70-Math.random()*155;
        mini.animate([
            {transform:"translate(-50%,-50%) scale(.3)",opacity:0},
            {opacity:1,offset:0.2},
            {transform:`translate(${x}px,${y}px) rotate(${x/3}deg)`,opacity:0}
        ],{duration:800+Math.random()*420,easing:"ease-out"}).onfinish=()=>mini.remove();
    }
}

coracao.onclick = async () => {
    if (trocando) return;
    trocando=true;
    coracoes();
    posicao++;
    if (posicao===bilhetes.length) {
        await sair(pegar("bilhete"));
        pegar("bilhete").hidden = true;
        abrirRosa();
    } else {
        await sair(frase);
        mostrarBilhete();
        await entrar(frase);
    }
    trocando=false;
};

// A frase aparece quando as pétalas se abrem.
function revelar() {
    if (!carta.classList.contains("guardada")) return;
    clearTimeout(esperaRosa);
    carta.classList.remove("guardada");
    carta.querySelector("h2").focus({preventScroll:true});
    animar(carta,[{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"none"}],1500);
}

function fotoFinal() {
    if (pegar("final").hidden) return;
    rosa.pause();
    rosa.hidden=true;
    pegar("aberta").hidden=false;
    revelar();
}

function abrirRosa() {
    document.body.classList.add("floresceu");
    pegar("final").hidden = false;
    window.scrollTo(0,0);
    if (reduzir) return fotoFinal();
    rosa.muted = true;
    esperaRosa = setTimeout(fotoFinal,17000);
    rosa.play().catch(fotoFinal);
}

rosa.ontimeupdate = () => {
    if (rosa.currentTime >= 8.3 && !pegar("final").hidden) revelar();
};
rosa.onended = revelar;
rosa.onerror = fotoFinal;

// Reinicia sem recarregar os arquivos ou deixar o áudio tocar duas vezes.
pegar("repetir").onclick = () => {
    clearTimeout(esperaRosa);
    musica.pause();
    musica.currentTime=0;
    rosa.pause();
    rosa.currentTime=0;
    posicao=0;
    som.hidden=true;
    pegar("final").hidden=true;
    rosa.hidden=false;
    pegar("aberta").hidden=true;
    carta.classList.add("guardada");
    document.body.classList.remove("floresceu");
    pegar("aviso").hidden=true;
    pegar("silencio").hidden=true;
    pegar("abertura").hidden=false;
    window.scrollTo(0,0);
    pegar("play").focus({preventScroll:true});
    entrar(pegar("abertura"));
};
