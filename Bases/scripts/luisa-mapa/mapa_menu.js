/* BANDy - 地图菜单 */

// 1. 获取页面中的两个选择器
const seletorFestival = document.getElementById("festival");
const seletorPonto = document.getElementById("ponto");


// 2. 显示之前保存的音乐节和目的地
seletorFestival.value = festivalAtual;
seletorPonto.value = pontoAtual;


// 3. 切换音乐节
seletorFestival.addEventListener("change", function() {

    festivalAtual = seletorFestival.value;

    // 切换音乐节后恢复默认目的地
    pontoAtual = "palco-x";
    pontoLivre = null;

    seletorPonto.value = pontoAtual;

    // 保存选择并更新跳转链接
    guardar();
    links();

});


// 4. 切换目的地
seletorPonto.addEventListener("change", function() {

    // 如果还没有自定义坐标，先进入2D地图选择
    if (seletorPonto.value === "livre" && !pontoLivre) {

        alert("Toca no mapa 2D para escolher um ponto personalizado.");

        seletorPonto.value = pontoAtual;

        return;
    }

    // 调用共享函数修改目的地
    escolherPonto(seletorPonto.value);

    seletorPonto.value = pontoAtual;

});


// 5. 初始化页面跳转链接
links();
