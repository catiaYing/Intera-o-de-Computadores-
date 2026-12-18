
const CHAVE_AMIGOS_REMOVIDOS = "bandy_amigos_removidos";

//个人主页

const perfis = {
    maria: {
        nome: "Maria",
        avatar: "M",
        id: "@maria_123",
        fotos: 3,
        amigos: 4,
        favoritos: 5,
        fotografias: ["Foto 1", "Foto 2", "Foto 3"],
        artistas: ["Taylor Swift", "The Weeknd", "Dua Lipa"],
        musicas: ["Cruel Summer", "Blinding Lights", "Levitating"]
    },

    filipe: {
        nome: "Filipe",
        avatar: "F",
        id: "@filipe_456",
        fotos: 4,
        amigos: 8,
        favoritos: 6,
        fotografias: ["Foto 1", "Foto 2", "Foto 3", "Foto 4"],
        artistas: ["Drake", "The Weeknd", "Travis Scott"],
        musicas: ["One Dance", "Starboy", "Goosebumps"]
    },

    ana: {
        nome: "Ana",
        avatar: "A",
        id: "@ana_789",
        fotos: 5,
        amigos: 12,
        favoritos: 7,
        fotografias: ["Foto 1", "Foto 2", "Foto 3", "Foto 4", "Foto 5"],
        artistas: ["Olivia Rodrigo", "Sabrina Carpenter", "Billie Eilish"],
        musicas: ["drivers license", "Espresso", "Birds of a Feather"]
    },

    santiago: {
        nome: "Santiago",
        avatar: "S",
        id: "@santiago_321",
        fotos: 2,
        amigos: 6,
        favoritos: 4,
        fotografias: ["Foto 1", "Foto 2"],
        artistas: ["Coldplay", "Imagine Dragons", "Maroon 5"],
        musicas: ["Viva La Vida", "Believer", "Memories"]
    },

    martim: {
        nome: "Martim",
        avatar: "M",
        id: "@martim_654",
        fotos: 3,
        amigos: 9,
        favoritos: 5,
        fotografias: ["Foto 1", "Foto 2", "Foto 3"],
        artistas: ["Ed Sheeran", "Justin Bieber", "Bruno Mars"],
        musicas: ["Perfect", "Love Yourself", "Talking to the Moon"]
    },

    

    "888": {
        nome: "888",
        avatar: "U",
        id: "@joao_888",
        fotos: 6,
        amigos: 18,
        favoritos: 9,
        fotografias: ["Foto 1", "Foto 2", "Foto 3", "Foto 4", "Foto 5", "Foto 6"],
        artistas: ["Post Malone", "Travis Scott", "The Weeknd"],
        musicas: ["Circles", "Goosebumps", "Die For You"]
    },

    "123": {
        nome: "123",
        avatar: "U",
        id: "@sofia_123",
        fotos: 8,
        amigos: 24,
        favoritos: 11,
        fotografias: ["Foto 1", "Foto 2", "Foto 3", "Foto 4", "Foto 5", "Foto 6", "Foto 7", "Foto 8"],
        artistas: ["Sabrina Carpenter", "Ariana Grande", "Billie Eilish"],
        musicas: ["Espresso", "we can't be friends", "Birds of a Feather"]
    },

    "118": {
        nome: "118",
        avatar: "U",
        id: "@miguel_118",
        fotos: 5,
        amigos: 15,
        favoritos: 8,
        fotografias: ["Foto 1", "Foto 2", "Foto 3", "Foto 4", "Foto 5"],
        artistas: ["Bruno Mars", "Justin Bieber", "Drake"],
        musicas: ["APT.", "Sorry", "God's Plan"]
    }
};


//锁定现有perfil

const parametros = new URLSearchParams(window.location.search);
const userId = parametros.get("user") || "maria";

// 搜索perfil
let perfil = perfis[userId];

// 如果不在lista就是私人
const perfilPrivado = !perfil;

// 获取联系人姓名以在私人资料页显示
if (!perfil) {
    let contactos = [];

    try {
        contactos = JSON.parse(
            localStorage.getItem("bandy_novos_contactos") || "[]"
        );

        if (!Array.isArray(contactos)) {
            contactos = [];
        }
    } catch (error) {
        contactos = [];
    }

    const contacto = contactos.find(
        item => String(item.id) === String(userId)
    );

    const nome = contacto
        ? (contacto.nome || contacto.name || "Utilizador")
        : "Utilizador";

    perfil = {
        nome: nome,
        avatar: nome.charAt(0).toUpperCase(),
        id: contacto?.username || contacto?.userTag || "@" + userId,
        fotos: 0,
        amigos: 0,
        favoritos: 0,
        fotografias: [],
        artistas: [],
        musicas: []
    };
}


//更新 perfil

function atualizarPerfil() {

    const avatar = document.getElementById("profileAvatar");
    const nome = document.getElementById("profileName");
    const id = document.getElementById("profileId");

    if (avatar) avatar.textContent = perfil.avatar;
    if (nome) nome.textContent = perfil.nome;
    if (id) id.textContent = perfil.id;

    document.title = "Perfil - " + perfil.nome;

    // 主要元素
    const privateProfile = document.getElementById("privateProfile");
    const profileStats = document.getElementById("profileStats");
    const photosSection = document.getElementById("photosSection");
    const artistsSection = document.getElementById("artistsSection");
    const songsSection = document.getElementById("songsSection");

    // privado还是publico
    if (perfilPrivado) {

        if (privateProfile) privateProfile.style.display = "block";
        if (profileStats) profileStats.style.display = "none";
        if (photosSection) photosSection.style.display = "none";
        if (artistsSection) artistsSection.style.display = "none";
        if (songsSection) songsSection.style.display = "none";

    } else {

        if (privateProfile) privateProfile.style.display = "none";
        if (profileStats) profileStats.style.display = "";
        if (photosSection) photosSection.style.display = "";
        if (artistsSection) artistsSection.style.display = "";
        if (songsSection) songsSection.style.display = "";
    }

    // Estatísticas
    const photoCount = document.getElementById("photoCount");
    const friendCount = document.getElementById("friendCount");
    const favoriteCount = document.getElementById("favoriteCount");

    if (photoCount) photoCount.textContent = perfil.fotos;
    if (friendCount) friendCount.textContent = perfil.amigos;
    if (favoriteCount) favoriteCount.textContent = perfil.favoritos;

    // 照片
    const photoGrid = document.getElementById("photoGrid");

    if (photoGrid) {
        photoGrid.innerHTML = "";

        perfil.fotografias.forEach(foto => {
            const elemento = document.createElement("div");
            elemento.className = "photo-placeholder";
            elemento.textContent = foto;
            photoGrid.appendChild(elemento);
        });
    }

    // Artistas 
    const artistsList = document.getElementById("artistsList");

    if (artistsList) {
        artistsList.innerHTML = "";

        perfil.artistas.forEach(artista => {
            const elemento = document.createElement("div");
            elemento.className = "favorite-item";
            elemento.textContent = artista;
            artistsList.appendChild(elemento);
        });
    }

    // Músicas 
    const songsList = document.getElementById("songsList");

    if (songsList) {
        songsList.innerHTML = "";

        perfil.musicas.forEach(musica => {
            const elemento = document.createElement("div");
            elemento.className = "favorite-item";
            elemento.textContent = musica;
            songsList.appendChild(elemento);
        });
    }

    // Chat
    const profileChat = document.getElementById("profileChat");

    if (profileChat) {
        profileChat.href =
            "chat.html?user=" + encodeURIComponent(userId);

        profileChat.dataset.userId = userId;
    }

    // QR Code
    const qrUserId = document.getElementById("qrUserId");

    if (qrUserId) {
        qrUserId.textContent = perfil.id;
    }

    // Denúncia
    const reportTitle = document.getElementById("reportTitle");

    if (reportTitle) {
        reportTitle.textContent = "Denunciar " + perfil.nome;
    }

    // Mensagem de remoção
    const removeMessage = document.getElementById("removeFriendMessage");

    if (removeMessage) {
        removeMessage.textContent =
            "Queres mesmo remover " + perfil.nome +
            " dos teus amigos?";
    }

    const successMessage = document.getElementById(
        "removeFriendSuccessMessage"
    );

    if (successMessage) {
        successMessage.textContent =
            perfil.nome + " foi removido(a) dos teus amigos.";
    }
}


//检查 se o amigo foi removido

function obterAmigosRemovidos() {
    try {
        const lista = JSON.parse(
            localStorage.getItem(CHAVE_AMIGOS_REMOVIDOS) || "[]"
        );

        return Array.isArray(lista) ? lista.map(String) : [];
    } catch (error) {
        return [];
    }
}

//保存 amigos removidos
function guardarAmigosRemovidos(lista) {
    localStorage.setItem(
        CHAVE_AMIGOS_REMOVIDOS,
        JSON.stringify(lista)
    );

    atualizarContactos();

    window.dispatchEvent(
        new CustomEvent("amizadesAtualizadas")
    );
}
//检查是否是已经删除的朋友

function amigoFoiRemovido(id) {
    return obterAmigosRemovidos().includes(String(id));
}

//删除朋友
function removerAmigo(id) {
    id = String(id);

    const removidos = obterAmigosRemovidos();

    if (!removidos.includes(id)) {
        removidos.push(id);
    }

    guardarAmigosRemovidos(removidos);
}

//从删除名单删掉
function adicionarAmigo(id) {
    id = String(id);

    const removidos = obterAmigosRemovidos();

    const atualizados = removidos.filter(
        item => item !== id
    );

    guardarAmigosRemovidos(atualizados);
}
//切换朋友状态

function alternarAmigo(id) {
    if (amigoFoiRemovido(id)) {
        adicionarAmigo(id);
        return false;
    }

    removerAmigo(id);
    return true;
}


//更新 contatos

function encontrarCartaoContacto(elemento) {
    return elemento.closest(
        ".conversation-row, .contact-card, .contact-item, " +
        ".contacto, .contact, li, article"
    );
}


function atualizarContactos() {
    const removidos = obterAmigosRemovidos();

    document.querySelectorAll('a[href*="user="]').forEach(link => {

        const url = new URL(link.href, window.location.href);
        const id = url.searchParams.get("user");

        if (!id) return;

        const cartao = encontrarCartaoContacto(link);

        if (!cartao) return;

        if (removidos.includes(String(id))) {
            cartao.style.display = "none";
        } else {
            cartao.style.display = "";
        }
    });
}


// 显示已经复制
function copiarLink() {
    alert("Link copiado!");
}


//qr code

function abrirQR() {
    const modal = document.getElementById("qrModal");

    if (modal) {
        modal.style.display = "flex";
    }
}


function fecharQR() {
    const modal = document.getElementById("qrModal");

    if (modal) {
        modal.style.display = "none";
    }
}


//denuncia

function abrirDenuncia() {
    const modal = document.getElementById("reportModal");

    if (modal) {
        modal.style.display = "flex";
    }

    const menu = document.querySelector(".menu");

    if (menu) {
        menu.removeAttribute("open");
    }
}


function fecharDenuncia() {
    const modal = document.getElementById("reportModal");

    if (modal) {
        modal.style.display = "none";
    }
}


function fecharSucesso() {
    const modal = document.getElementById("successModal");

    if (modal) {
        modal.style.display = "none";
    }
}


//关闭菜单

function fecharMenuPerfil() {
    const menu = document.querySelector(".menu");

    if (menu) {
        menu.removeAttribute("open");
    }
}

//显示删除好友的模态框
function mostrarModalRemoverAmigo() {
    fecharMenuPerfil();

    const modal = document.getElementById("removeFriendModal");
    const mensagem = document.getElementById("removeFriendMessage");

    if (mensagem) {
        mensagem.textContent =
            "Queres mesmo remover " + perfil.nome +
            " dos teus amigos?";
    }

    if (modal) {
        modal.style.display = "flex";
    } else {
        if (confirm("Queres remover " + perfil.nome + " dos teus amigos?")) {
            concluirRemocaoAmigo(userId, perfil.nome);
        }
    }
}


function fecharModalRemoverAmigo() {
    const modal = document.getElementById("removeFriendModal");

    if (modal) {
        modal.style.display = "none";
    }
}

//完成删除好友后回到联系人列表
function concluirRemocaoAmigo(id, nome) {
    removerAmigo(id);

    fecharModalRemoverAmigo();

    const successModal = document.getElementById(
        "removeFriendSuccessModal"
    );

    const successMessage = document.getElementById(
        "removeFriendSuccessMessage"
    );

    if (successMessage) {
        successMessage.textContent =
            nome + " foi removido(a) dos teus amigos.";
    }

    if (successModal) {
        successModal.style.display = "flex";
    } else {
        alert(nome + " foi removido(a) dos teus amigos.");
    }

    window.setTimeout(function() {
        window.location.href = "contactos.html";
    }, 900);
}


function alternarAmizade() {
    mostrarModalRemoverAmigo();
}


// Atualizar perfil e contactos ao carregar a página

document.addEventListener("DOMContentLoaded", function() {

    atualizarPerfil();
    atualizarContactos();

    const cancelButton = document.getElementById(
        "cancelRemoveFriend"
    );

    const cancelButton2 = document.getElementById(
        "cancelRemoveFriendButton"
    );

    const confirmButton = document.getElementById(
        "confirmRemoveFriendButton"
    );

    const removeModal = document.getElementById(
        "removeFriendModal"
    );

    if (cancelButton) {
        cancelButton.addEventListener(
            "click",
            fecharModalRemoverAmigo
        );
    }

    if (cancelButton2) {
        cancelButton2.addEventListener(
            "click",
            fecharModalRemoverAmigo
        );
    }

    if (confirmButton) {
        confirmButton.addEventListener("click", function() {
            concluirRemocaoAmigo(userId, perfil.nome);
        });
    }

    // 按钮点击外部关闭 modal
    if (removeModal) {
        removeModal.addEventListener("click", function(event) {
            if (event.target === removeModal) {
                fecharModalRemoverAmigo();
            }
        });
    }

    // 发送denuncia
    const reportForm = document.getElementById("reportForm");

    if (reportForm) {
        reportForm.addEventListener("submit", function(event) {
            event.preventDefault();

            fecharDenuncia();

            const successModal = document.getElementById("successModal");

            if (successModal) {
                successModal.style.display = "flex";
            }

            reportForm.reset();
        });
    }

    // 关掉qr点击外面
    const qrModal = document.getElementById("qrModal");

    if (qrModal) {
        qrModal.addEventListener("click", function(event) {
            if (event.target === qrModal) {
                fecharQR();
            }
        });
    }

    // 更新如果其他标签页修改了朋友列表
    window.addEventListener("amizadesAtualizadas", function() {
        atualizarContactos();
    });

    // 更新 contatos se localStorage mudar em outra aba
    window.addEventListener("storage", function(event) {
        if (event.key === CHAVE_AMIGOS_REMOVIDOS) {
            atualizarContactos();
        }
    });
});
