/* BANDy - 地图共享数据 */

// 三个音乐节的模拟地图数据
// 坐标使用百分比表示：[x, y]
// x表示横向位置，y表示纵向位置

const festivais = {
    alive: {
        nome: "NOS Alive",

        // 用户的初始位置和音乐节入口
        origem: [12, 85],
        entrada: [12, 85],

        // 四个舞台在地图上的位置
        palcos: {
            "palco-x": [20, 20],
            "side-stage": [80, 20],
            "palco-y": [75, 65],
            "palco-z": [35, 55]
        },

        // 主要通道的位置
        corredor: 45
    },

    kalorama: {
        nome: "MEO Kalorama",
        origem: [50, 90],
        entrada: [50, 90],

        palcos: {
            "palco-x": [75, 18],
            "side-stage": [20, 30],
            "palco-y": [25, 65],
            "palco-z": [75, 70]
        },

        corredor: 52
    },

    primavera: {
        nome: "Primavera Sound",
        origem: [85, 85],
        entrada: [85, 85],

        palcos: {
            "palco-x": [18, 65],
            "side-stage": [70, 20],
            "palco-y": [25, 25],
            "palco-z": [65, 60]
        },

        corredor: 45
    }
};


// Chat聊天页面和地图页面使用的地点名称

const nomesPontos = {
    "palco-x": "Palco X",
    "side-stage": "Side Stage",
    "palco-y": "Palco Y",
    "palco-z": "Palco Z",
    "livre": "Ponto personalizado"
};


// 读取URL地址中的参数

const params = new URLSearchParams(
    window.location.search
);

// 判断用户是否从Chat页面进入地图
const origemChat = params.get("origem") === "chat";

// 获取聊天联系人，默认使用maria
const contactoChat = params.get("user") || "maria";


// 获取当前选择的音乐节

// 优先读取URL中的festival参数
// 如果没有，则读取localStorage中之前的选择
// 如果都没有，则默认使用alive

let festivalAtual =
    params.get("festival") ||
    localStorage.getItem("festivalMapa") ||
    "alive";

// 如果音乐节不存在，则恢复默认值
if (!festivais[festivalAtual]) {
    festivalAtual = "alive";
}


// 获取当前选择的目的地

// 优先读取URL参数，其次读取localStorage
// 默认目的地为Palco X

let pontoAtual =
    params.get("ponto") ||
    localStorage.getItem("pontoMapa") ||
    "palco-x";

// 如果目的地不存在，则恢复默认值
if (!nomesPontos[pontoAtual]) {
    pontoAtual = "palco-x";
}


// 自定义会合点

// null表示暂时没有选择自定义地点
let pontoLivre = null;

try {

    // 读取之前保存的自定义地点
    const guardado = JSON.parse(
        localStorage.getItem("pontoLivreMapa")
    );

    // 检查保存的数据是否存在
    // 检查是否属于当前音乐节
    // 检查x和y是否为有效的有限数字
    if (
        guardado &&
        guardado.festival === festivalAtual &&
        Number.isFinite(guardado.x) &&
        Number.isFinite(guardado.y)
    ) {
        pontoLivre = [guardado.x, guardado.y];
    }

} catch (erro) {

    // 如果读取数据失败，则不使用自定义地点
    pontoLivre = null;
}


// 从URL读取自定义地点的坐标

if (params.has("x") && params.has("y")) {

    // 将URL中的字符串转换为数字
    const x = Number(params.get("x"));
    const y = Number(params.get("y"));

    if (Number.isFinite(x) && Number.isFinite(y)) {

        // 将坐标限制在5%到95%之间
        // 避免标记过于靠近地图边缘
        pontoLivre = [
            Math.max(5, Math.min(95, x)),
            Math.max(5, Math.min(95, y))
        ];
    }
}

// 如果选择了自定义地点但没有有效坐标
// 则恢复默认目的地Palco X

if (pontoAtual === "livre" && !pontoLivre) {
    pontoAtual = "palco-x";
}


// 保存用户当前的选择

function guardar() {

    // 保存当前音乐节和目的地
    localStorage.setItem("festivalMapa", festivalAtual);
    localStorage.setItem("pontoMapa", pontoAtual);

    // 如果存在自定义地点，则保存音乐节和坐标
    if (pontoLivre) {
        localStorage.setItem(
            "pontoLivreMapa",
            JSON.stringify({
                festival: festivalAtual,
                x: pontoLivre[0],
                y: pontoLivre[1]
            })
        );
    }
}


// 获取目的地的坐标

function destino() {

    // 如果是自定义地点，返回用户选择的坐标
    if (pontoAtual === "livre") {
        return pontoLivre;
    }

    // 否则返回当前音乐节对应舞台的坐标
    return festivais[festivalAtual].palcos[pontoAtual];
}


// 创建一条模拟导航路线

function percurso() {

    // 获取当前音乐节的数据
    const festival = festivais[festivalAtual];

    // 起点、终点和主要通道
    const inicio = festival.origem;
    const fim = destino();
    const corredor = festival.corredor;

    // 如果没有有效目的地，只返回起点
    if (!fim) {
        return [inicio];
    }

    // Kalorama的主要通道是横向的
    // 先移动到横向通道，再前往目的地

    if (festivalAtual === "kalorama") {
        return [
            inicio,
            [inicio[0], corredor],
            [fim[0], corredor],
            fim
        ];
    }

    // 其他音乐节的主要通道是纵向的
    // 先移动到纵向通道，再前往目的地

    return [
        inicio,
        [corredor, inicio[1]],
        [corredor, fim[1]],
        fim
    ];
}


// 创建2D地图与AR导航之间的跳转链接

function urlPagina(pagina) {

    // 将当前音乐节和目的地添加到URL参数
    const dados = new URLSearchParams({
        festival: festivalAtual,
        ponto: pontoAtual
    });

    // 如果来自Chat，则保留聊天来源和联系人
    if (origemChat) {
        dados.set("origem", "chat");
        dados.set("user", contactoChat);
    }

    // 如果使用自定义地点，则传递x和y坐标
    if (pontoAtual === "livre" && pontoLivre) {
        dados.set("x", pontoLivre[0]);
        dados.set("y", pontoLivre[1]);
    }

    // 返回完整的页面地址
    return pagina + "?" + dados.toString();
}


// 更新页面中的跳转链接

function links() {

    // 找到所有具有data-link属性的元素
    document.querySelectorAll("[data-link]").forEach(
        function(elemento) {

            // 根据当前选择生成新的跳转地址
            elemento.href = urlPagina(
                elemento.dataset.link
            );
        }
    );
}


// 更新页面中显示的音乐节和目的地名称

function atualizarTitulo() {

    // 更新所有具有data-festival-nome属性的元素
    document.querySelectorAll(
        "[data-festival-nome]"
    ).forEach(function(elemento) {
        elemento.textContent =
            festivais[festivalAtual].nome;
    });

    // 更新所有具有data-ponto-nome属性的元素
    document.querySelectorAll(
        "[data-ponto-nome]"
    ).forEach(function(elemento) {
        elemento.textContent =
            nomesPontos[pontoAtual];
    });
}


// 选择另一个目的地

function escolherPonto(ponto) {

    // 如果会合点已经在Chat中确认
    // 不允许用户在地图中单方面修改
    if (origemChat) {
        return;
    }

    // 如果没有自定义坐标，则不能选择自定义地点
    if (ponto === "livre" && !pontoLivre) {
        return;
    }

    // 检查选择的舞台是否属于当前音乐节
    if (
        ponto !== "livre" &&
        !festivais[festivalAtual].palcos[ponto]
    ) {
        return;
    }

    // 更新当前目的地
    pontoAtual = ponto;

    // 保存选择、更新标题和页面链接
    guardar();
    atualizarTitulo();
    links();
}


// 保存页面初始化时的状态

guardar();
