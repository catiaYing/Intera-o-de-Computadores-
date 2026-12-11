/* BANDy - 2D地图 */


// 获取页面中的HTML元素

// 音乐节选择器和目的地选择器
const seletorFestival = document.getElementById("festival");
const seletorPonto = document.getElementById("ponto");

// 选择面板、地图容器、舞台标记和路线
const painelEscolha = document.getElementById("painel-escolha");
const mapa = document.getElementById("mapa-recinto");
const marcadores = document.getElementById("marcadores");
const rota = document.getElementById("linha-rota");

// 用户起点、音乐节入口和自定义地点
const inicio = document.getElementById("origem");
const entrada = document.getElementById("local-entrada");
const personalizado = document.getElementById("ponto-personalizado");

// 确认按钮、确认信息和帮助文字
const confirmar = document.getElementById("confirmar-ponto");
const mensagem = document.getElementById("mensagem-confirmacao");
const ajuda = document.getElementById("ajuda-mapa");


// 根据百分比坐标将元素放在地图上

function colocar(elemento, posicao) {

    // x坐标控制横向位置
    elemento.style.left = posicao[0] + "%";

    // y坐标控制纵向位置
    elemento.style.top = posicao[1] + "%";
}


// 同步两个下拉选择器的值

function sincronizar() {

    // 显示当前音乐节
    seletorFestival.value = festivalAtual;

    // 显示当前目的地
    seletorPonto.value = pontoAtual;
}


// 绘制地图和导航路线

function desenhar() {

    // 获取当前音乐节的数据
    const festival = festivais[festivalAtual];

    // 根据音乐节名称修改CSS类
    // 从而显示对应的地图场景
    mapa.className = "mapa-recinto " + festivalAtual;

    // 设置用户当前位置和音乐节入口
    colocar(inicio, festival.origem);
    colocar(entrada, festival.entrada);

    // 调整入口标签的位置
    // 避免入口文字遮挡代表用户的蓝色圆点
    entrada.style.transform = "translate(-50%, 14px)";

    // 清除之前绘制的舞台标记
    marcadores.innerHTML = "";

    // 遍历当前音乐节的四个舞台
    for (const id in festival.palcos) {

        // 动态创建舞台按钮
        const botao = document.createElement("button");

        botao.type = "button";
        botao.className = "marcador palco";

        // 设置舞台按钮显示的名称
        botao.textContent = nomesPontos[id];

        // 根据舞台坐标设置按钮的位置
        colocar(botao, festival.palcos[id]);

        // 如果舞台是当前目的地，则添加选中样式
        if (pontoAtual === id) {
            botao.classList.add("ativo");
        }

        // 点击舞台按钮时选择该舞台
        botao.addEventListener("click", function(evento) {

            // 阻止点击事件传播到地图容器
            // 避免点击舞台时同时创建自定义地点
            evento.stopPropagation();

            // 如果来自Chat，则不允许修改已确认的会合点
            if (origemChat) {
                return;
            }

            // 更新当前目的地
            escolherPonto(id);

            // 同步选择器并重新绘制地图
            sincronizar();
            desenhar();

            // 清除之前的确认信息
            mensagem.textContent = "";
        });

        // 将创建的舞台按钮添加到地图
        marcadores.appendChild(botao);
    }

    // 只有选择了有效的自定义地点才显示对应标记
    personalizado.hidden = (
        pontoAtual !== "livre" || !pontoLivre
    );

    // 将自定义地点标记放在对应坐标上
    if (pontoAtual === "livre" && pontoLivre) {
        colocar(personalizado, pontoLivre);
    }

    // 使用SVG绘制绿色导航路线
    // 调用共享数据文件中的percurso函数获取路线坐标
    const pontos = percurso();

    // 将坐标数组转换为SVG所需要的"x,y"格式
    const coordenadas = pontos.map(function(p) {
        return p[0] + "," + p[1];
    });

    // 将所有坐标连接起来并更新SVG的points属性
    rota.setAttribute(
        "points",
        coordenadas.join(" ")
    );

    // 更新页面显示的名称和跳转链接
    atualizarTitulo();
    links();
}


// 切换音乐节

seletorFestival.addEventListener("change", function() {

    // 如果来自Chat，则不允许更改音乐节
    if (origemChat) {
        sincronizar();
        return;
    }

    // 获取用户新选择的音乐节
    festivalAtual = seletorFestival.value;

    // 切换音乐节时恢复默认舞台
    // 同时清除之前的自定义地点
    pontoAtual = "palco-x";
    pontoLivre = null;

    // 保存数据、同步选择器、重新绘制地图
    guardar();
    sincronizar();
    desenhar();

    // 清除之前的确认信息
    mensagem.textContent = "";
});


// 通过下拉选择器修改目的地

seletorPonto.addEventListener("change", function() {

    // 如果来自Chat，则不允许修改目的地
    if (origemChat) {
        sincronizar();
        return;
    }

    // 如果选择自定义地点但还没有对应坐标
    // 提示用户先点击地图
    if (seletorPonto.value === "livre" && !pontoLivre) {
        alert("Toca no mapa para escolher um ponto.");
        sincronizar();
        return;
    }

    // 修改当前目的地
    escolherPonto(seletorPonto.value);

    // 同步选择器并重新绘制地图
    sincronizar();
    desenhar();

    // 清除之前的确认信息
    mensagem.textContent = "";
});


// 点击地图选择自定义会合点

mapa.addEventListener("click", function(evento) {

    // 如果来自Chat，则不允许重新选择会合点
    if (origemChat) {
        return;
    }

    // 如果点击的是舞台按钮，则不创建自定义地点
    if (evento.target.closest("button")) {
        return;
    }

    // 获取地图在浏览器中的位置和尺寸
    const limites = mapa.getBoundingClientRect();

    // 计算点击位置相对于地图左边的百分比
    const x = (
        evento.clientX - limites.left
    ) / limites.width * 100;

    // 计算点击位置相对于地图顶部的百分比
    const y = (
        evento.clientY - limites.top
    ) / limites.height * 100;

    // 将坐标限制在5%到95%之间并四舍五入
    // 避免自定义地点过于靠近地图边缘
    pontoLivre = [
        Math.round(Math.max(5, Math.min(95, x))),
        Math.round(Math.max(5, Math.min(95, y)))
    ];

    // 将当前目的地设置为自定义地点
    escolherPonto("livre");

    // 同步选择器并重新绘制地图
    sincronizar();
    desenhar();

    // 清除之前的确认信息
    mensagem.textContent = "";
});


// 点击按钮确认会合点

confirmar.addEventListener("click", function() {

    // 保存用户当前选择的音乐节和目的地
    guardar();

    // 显示确认成功的反馈信息
    mensagem.textContent =
        "✓ Ponto de encontro confirmado!";
});


// 设置从Chat进入地图时的界面

function configurarChat() {

    // 如果不是从Chat进入，则保留正常地图功能
    if (!origemChat) {
        return;
    }

    // 会合点已经在Chat中确认
    // 因此隐藏选择面板和确认按钮
    painelEscolha.hidden = true;
    confirmar.hidden = true;

    // 禁用音乐节和目的地选择器
    seletorFestival.disabled = true;
    seletorPonto.disabled = true;

    // 将地图鼠标样式恢复为普通箭头
    mapa.style.cursor = "default";

    // 显示会合点已确认的信息
    mensagem.textContent =
        "✓ Ponto de encontro confirmado no Chat.";

    // 提示用户沿着路线前往约定的会合点
    ajuda.textContent =
        "Segue o percurso até ao ponto de encontro combinado.";

    // 获取返回Chat的按钮
    const voltar = document.getElementById("voltar-mapa");

    // 保留聊天联系人和当前音乐节
    const dados = new URLSearchParams({
        user: contactoChat,
        festival: festivalAtual
    });

    // 设置返回原来聊天页面的链接
    voltar.href = "../catia/chat.html?" + dados.toString();
}


// 页面初始化

// 同步当前音乐节和目的地
sincronizar();

// 检查是否从Chat进入
configurarChat();

// 绘制地图和导航路线
desenhar();
