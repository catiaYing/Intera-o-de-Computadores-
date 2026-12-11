/* ==========================================
   BANDy - AR导航
   基于2D地图路线的模拟导航
   ========================================== */


// 1. 获取页面中的HTML元素

// AR场景容器
const vistaAR =
    document.getElementById("vista-ar");

// 导航方向箭头
const setaAR =
    document.getElementById("seta-ar");

// 当前导航状态
const estadoAR =
    document.getElementById("estado-ar");

// 当前导航步骤
const passoAR =
    document.getElementById("passo-ar");

// 当前方向提示
const direcaoAR =
    document.getElementById("direcao-ar");

// 当前步骤的详细说明
const detalheAR =
    document.getElementById("detalhe-ar");

// 导航进度文字
const progressoAR =
    document.getElementById("progresso-ar");

// 进度条的填充部分
const preenchimentoAR =
    document.getElementById("preenchimento-ar");

// 开始导航按钮
const botaoIniciar =
    document.getElementById("iniciar-ar");

// 上一步按钮
const botaoAnterior =
    document.getElementById("passo-anterior");

// 下一步按钮
const botaoProximo =
    document.getElementById("proximo-passo");

// 确认到达按钮
const botaoCheguei =
    document.getElementById("cheguei");

// 重新开始导航按钮
const botaoReiniciar =
    document.getElementById("reiniciar-ar");

// 上一步和下一步按钮的容器
const botoesPassos =
    document.getElementById("botoes-passos");


// 2. 导航状态

// 是否已经开始导航
let iniciado = false;

// 是否已经完成导航
let concluido = false;

// 当前导航步骤的索引，从0开始
let passoAtual = 0;


// 3. 获取目的地名称

// 根据当前目的地获取对应名称
// 如果没有对应名称，则使用默认的会合点名称

const nomeDestino =
    nomesPontos[pontoAtual] ||
    "Ponto de encontro";


// 4. 判断地图中的初始移动方向

function direcaoInicial(dx, dy) {

    // 比较横向和纵向移动距离
    // Math.abs用于获取绝对值

    if (Math.abs(dx) >= Math.abs(dy)) {

        // x增加表示向右移动
        if (dx > 0) {
            return {
                seta: "→",
                titulo: "Segue para a direita"
            };
        }

        // x减少表示向左移动
        return {
            seta: "←",
            titulo: "Segue para a esquerda"
        };
    }

    // 在网页坐标中，y减少表示向上移动
    if (dy < 0) {
        return {
            seta: "↑",
            titulo: "Segue em frente"
        };
    }

    // y增加表示向下移动
    return {
        seta: "↓",
        titulo: "Segue pelo caminho indicado"
    };
}


// 5. 判断路线中的转弯方向

function identificarViragem(anterior, atual) {

    // 获取上一段路线的方向向量
    const dx1 = anterior[0];
    const dy1 = anterior[1];

    // 获取当前路线的方向向量
    const dx2 = atual[0];
    const dy2 = atual[1];

    // 使用二维向量叉积判断转弯方向
    // 在当前地图坐标系中，y轴向下增加

    const cruzado =
        dx1 * dy2 - dy1 * dx2;

    // 叉积大于0，表示右转
    if (cruzado > 0) {
        return {
            seta: "→",
            titulo: "Vira à direita"
        };
    }

    // 叉积小于0，表示左转
    if (cruzado < 0) {
        return {
            seta: "←",
            titulo: "Vira à esquerda"
        };
    }

    // 叉积等于0时，本原型显示继续直行
    return {
        seta: "↑",
        titulo: "Continua em frente"
    };
}


// 6. 根据地图路线创建导航步骤

function criarPassos() {

    // 使用与2D地图相同的路线
    // 保证两个页面的路线一致

    const pontos = percurso();

    // 用于保存生成的所有导航步骤
    const resultado = [];

    // 保存上一段路线的方向
    // null表示还没有上一段路线
    let direcaoAnterior = null;

    // 从第二个坐标点开始遍历
    // 每两个相邻坐标点组成一段路线
    for (let i = 1; i < pontos.length; i++) {

        // 获取上一点和当前点
        const anterior = pontos[i - 1];
        const atual = pontos[i];

        // 计算两个坐标之间的移动距离
        const dx = atual[0] - anterior[0];
        const dy = atual[1] - anterior[1];

        // 如果两个坐标完全相同
        // 则没有实际移动，跳过这一段路线

        if (dx === 0 && dy === 0) {
            continue;
        }

        // 保存当前路线的方向向量
        const direcaoAtual = [dx, dy];

        // 用于保存当前步骤的方向提示
        let indicacao;

        // 如果是第一段路线
        // 则根据坐标计算初始方向
        if (direcaoAnterior === null) {

            indicacao = direcaoInicial(dx, dy);

        } else {

            // 如果不是第一段路线
            // 则比较上一段和当前段的方向
            // 判断是否需要左转或右转

            indicacao = identificarViragem(
                direcaoAnterior,
                direcaoAtual
            );
        }


        // 为当前导航步骤生成辅助说明

        let detalhe = "Segue pelo corredor do recinto.";

        // 如果是第一个有效导航步骤
        // 提示用户从音乐节入口出发
        if (resultado.length === 0) {

            detalhe =
                "Sai da entrada e segue pelo caminho indicado no mapa.";

        }

        // 如果是路线中的最后一段
        // 提示用户即将到达目的地
        if (i === pontos.length - 1) {

            detalhe =
                "Último troço até ao " +
                nomeDestino + ".";
        }


        // 将当前步骤的箭头、标题和详细说明保存到数组
        resultado.push({
            seta: indicacao.seta,
            titulo: indicacao.titulo,
            detalhe: detalhe
        });

        // 保存当前方向
        // 用于下一次循环时判断转弯方向
        direcaoAnterior = direcaoAtual;
    }

    // 返回所有生成的导航步骤
    return resultado;
}


// 7. 保存生成的所有导航步骤

const passosNavegacao = criarPassos();


// 8. 根据当前导航状态更新页面

function atualizarAR() {

    // 根据音乐节名称设置CSS类
    // 显示对应音乐节的AR模拟场景

    vistaAR.className =
        "vista-ar " + festivalAtual;

    // 如果导航已经完成，则添加到达状态的样式
    if (concluido) {
        vistaAR.classList.add("chegada");
    }

    // 更新音乐节、目的地名称和页面跳转链接

    atualizarTitulo();
    links();


    // 8.1. 导航尚未开始

    if (!iniciado) {

        // 显示准备状态
        estadoAR.textContent = "Preparado";

        passoAR.textContent =
            "Pronto para começar";

        // 默认显示向上的箭头
        setaAR.textContent = "↑";

        direcaoAR.textContent =
            "Percurso preparado";

        // 提示用户开始导航
        detalheAR.textContent =
            "Inicia a navegação para chegar ao " +
            nomeDestino + ".";

        // 显示尚未开始的进度
        progressoAR.textContent =
            "Não iniciado";

        preenchimentoAR.style.width = "0%";

        // 只显示开始导航按钮
        botaoIniciar.hidden = false;
        botoesPassos.hidden = true;
        botaoCheguei.hidden = true;
        botaoReiniciar.hidden = true;

        // 结束函数，避免执行后面的导航状态
        return;
    }


    // 8.2. 导航已经完成

    // 如果用户已确认到达
    // 或者没有需要移动的导航步骤
    if (concluido || passosNavegacao.length === 0) {

        // 显示完成状态
        estadoAR.textContent = "Concluído";

        passoAR.textContent =
            "Destino alcançado";

        // 将方向箭头替换为成功符号
        setaAR.textContent = "✓";

        direcaoAR.textContent =
            "Chegaste!";

        // 显示到达的目的地名称
        detalheAR.textContent =
            "Estás no ponto de encontro: " +
            nomeDestino + ".";

        // 将导航进度设置为100%
        progressoAR.textContent =
            "100%";

        preenchimentoAR.style.width = "100%";

        // 隐藏导航按钮，只显示重新开始按钮
        botaoIniciar.hidden = true;
        botoesPassos.hidden = true;
        botaoCheguei.hidden = true;
        botaoReiniciar.hidden = false;

        // 添加成功到达的场景样式
        vistaAR.classList.add("chegada");

        return;
    }


    // 8.3. 正在进行导航

    // 获取当前导航步骤的数据
    const passo = passosNavegacao[passoAtual];

    // 获取导航步骤的总数量
    const total = passosNavegacao.length;

    // 数组索引从0开始
    // 页面中显示的步骤编号从1开始
    const numero = passoAtual + 1;

    // 显示正在导航的状态
    estadoAR.textContent = "Em curso";

    // 显示当前步骤和总步骤数
    passoAR.textContent =
        "Passo " + numero + " de " + total;

    // 更新方向箭头
    setaAR.textContent = passo.seta;

    // 更新方向提示
    direcaoAR.textContent =
        passo.titulo;

    // 更新当前步骤的详细说明
    detalheAR.textContent =
        passo.detalhe;

    // 根据当前步骤计算进度百分比

    const percentagem =
        Math.round(numero / total * 100);

    // 更新进度文字
    progressoAR.textContent =
        percentagem + "%";

    // 更新进度条的宽度
    preenchimentoAR.style.width =
        percentagem + "%";


    // 8.4. 根据导航状态控制按钮

    // 导航开始后隐藏开始按钮
    // 同时允许用户重新开始导航
    botaoIniciar.hidden = true;
    botaoReiniciar.hidden = false;

    // 如果是第一步，则禁用上一步按钮
    botaoAnterior.disabled =
        passoAtual === 0;

    // 判断当前步骤是否为最后一步
    const ultimoPasso =
        passoAtual === total - 1;

    // 如果还没有到达最后一步
    // 显示上一步和下一步按钮

    botoesPassos.hidden = ultimoPasso;

    // 如果已经到达最后一步
    // 显示确认到达按钮

    botaoCheguei.hidden = !ultimoPasso;
}


// 9. 点击开始导航按钮

botaoIniciar.addEventListener(
    "click",
    function() {

        // 将状态设置为已经开始、尚未完成
        iniciado = true;
        concluido = false;

        // 从第一个导航步骤开始
        passoAtual = 0;

        // 更新AR页面
        atualizarAR();
    }
);


// 10. 点击下一步按钮

botaoProximo.addEventListener(
    "click",
    function() {

        // 如果导航没有开始或已经完成
        // 则不执行下一步操作
        if (!iniciado || concluido) {
            return;
        }

        // 检查当前步骤是否还没有到达最后一步
        if (
            passoAtual <
            passosNavegacao.length - 1
        ) {

            // 当前步骤索引增加1
            passoAtual++;

            // 更新AR页面
            atualizarAR();
        }
    }
);


// 11. 点击上一步按钮

botaoAnterior.addEventListener(
    "click",
    function() {

        // 如果导航没有开始或已经完成
        // 则不执行上一步操作
        if (!iniciado || concluido) {
            return;
        }

        // 检查当前步骤是否大于0
        // 避免访问不存在的负数索引
        if (passoAtual > 0) {

            // 当前步骤索引减少1
            passoAtual--;

            // 更新AR页面
            atualizarAR();
        }
    }
);


// 12. 点击Cheguei按钮确认到达

botaoCheguei.addEventListener(
    "click",
    function() {

        // 将导航状态设置为已完成
        concluido = true;

        // 更新页面并显示到达成功的信息
        atualizarAR();
    }
);


// 13. 点击重新开始导航按钮

botaoReiniciar.addEventListener(
    "click",
    function() {

        // 重置导航状态
        iniciado = true;
        concluido = false;

        // 将导航步骤恢复到第一步
        passoAtual = 0;

        // 更新AR页面
        atualizarAR();
    }
);


// 14. 初始化AR页面

// 根据初始导航状态显示准备界面
atualizarAR();
