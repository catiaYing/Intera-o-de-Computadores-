/* =====================================
   BANDy - Confirmação
   付款成功、保存门票及页面跳转
===================================== */

// 保存当前购买的门票ID
let bilheteId = null;


// 1. 登记已完成的购买
// 让购买的门票显示在 Os meus bilhetes 页面
(function registarCompra() {

    try {

        // 读取选票页面保存的购买信息
        const guardada = sessionStorage.getItem("bandyCompra");

        // 如果没有购买信息，结束函数
        if (!guardada) {
            return;
        }

        // 如果当前订单已经登记过
        // 防止刷新页面时重复生成门票
        if (sessionStorage.getItem("bandyCompraRegistada") === guardada) {

            // 读取之前保存的门票ID
            bilheteId = sessionStorage.getItem("bandyBilheteId");

            return;
        }

        // 将JSON字符串转换为JavaScript对象
        const compra = JSON.parse(guardada);

        // 读取之前购买的所有门票
        // 如果没有门票，则使用空数组
        const bilhetes = JSON.parse(localStorage.getItem("bilhetesComprados")) || [];

        // 使用当前时间戳生成新门票ID
        bilheteId = Date.now();

        // 将新门票添加到门票列表
        bilhetes.push({
            id: bilheteId,
            festival: compra.festival,
            tipo: compra.tipo,
            preco: Number(compra.preco),
            quantidade: Number(compra.quantidade),
            total: Number(compra.total) || Number(compra.preco) * Number(compra.quantidade)
        });

        // 将更新后的门票列表保存到localStorage
        localStorage.setItem("bilhetesComprados", JSON.stringify(bilhetes));

        // 保存当前门票ID，刷新页面后仍然可以读取
        sessionStorage.setItem("bandyBilheteId", bilheteId);

        // 标记当前订单已经登记
        // 防止刷新确认页面时重复生成门票
        sessionStorage.setItem("bandyCompraRegistada", guardada);

    } catch (erro) {

        // 如果保存失败，在控制台显示错误
        console.error("Não foi possível registar a compra", erro);

    }

})();


// 2. 点击 Ver o meu bilhete
document.getElementById("verBilhete").addEventListener("click", function() {

    // 如果存在当前门票ID
    if (bilheteId !== null) {

        // 通过URL传递门票ID
        // 让电子票页面找到对应的门票
        window.location.href = "../catia/bilhete_digital.html?id=" + bilheteId;

    } else {

        // 如果没有门票ID，则返回门票列表
        // 避免打开无法显示信息的电子票页面
        window.location.href = "../catia/bilhetes.html";

    }

});


// 3. 点击 Ver os meus festivais
document.getElementById("verFestivais").addEventListener("click", function() {

    // 跳转到所有已购买门票的页面
    window.location.href = "../catia/bilhetes.html";

});
