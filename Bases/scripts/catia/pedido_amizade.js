document.addEventListener("DOMContentLoaded", function () {
    const requestForm = document.getElementById("requestForm");
    const messageInput = document.getElementById("requestMessage");

    const photoInput = document.getElementById("photoInput");
    const photoModal = document.getElementById("photo-modal");
    const addPhotoButton = document.getElementById("addPhotoButton");

    const selectedPhotoContainer =
        document.getElementById("selectedPhotoContainer");

    const selectedAlbumPhoto =
        document.getElementById("selectedAlbumPhoto");

    const removeAlbumPhoto =
        document.getElementById("removeAlbumPhoto");

    const successModal = document.getElementById("successModal");
    const successButton = document.getElementById("successButton");

    const errorModal = document.getElementById("errorModal");
    const errorButton = document.getElementById("errorButton");

    let selectedPhoto = null;

    function mostrarFotografia(foto) {
        selectedPhoto = foto;

        selectedAlbumPhoto.src = foto;
        addPhotoButton.style.display = "none";
        selectedPhotoContainer.style.display = "flex";
    }

    const fotoGuardada =
        sessionStorage.getItem("fotoPedidoAmizade");

    if (fotoGuardada) {
        mostrarFotografia(fotoGuardada);
        sessionStorage.removeItem("fotoPedidoAmizade");
    }

    photoInput.addEventListener("change", function () {
        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Por favor, seleciona uma imagem válida.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            mostrarFotografia(event.target.result);
        };

        reader.readAsDataURL(file);

        photoModal.checked = false;
    });

    removeAlbumPhoto.addEventListener("click", function () {
        selectedPhoto = null;

        selectedAlbumPhoto.src = "";
        selectedPhotoContainer.style.display = "none";
        addPhotoButton.style.display = "flex";

        photoInput.value = "";

        sessionStorage.removeItem("fotoPedidoAmizade");
    });

    requestForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const message = messageInput.value.trim();

        if (message === "") {
            errorModal.style.display = "flex";
            return;
        }

        const destinatarioGuardado =
            sessionStorage.getItem("destinatarioPedido");

        let destinatario = null;

        if (destinatarioGuardado) {
            try {
                destinatario = JSON.parse(destinatarioGuardado);
            } catch (error) {
                destinatario = null;
            }
        }

        if (!destinatario || !destinatario.id) {
            alert("Não foi possível identificar o destinatário.");
            return;
        }

        const userId = String(destinatario.id);

        // Se o amigo foi removido anteriormente, permitir novo pedido.
        let removidos = [];

        try {
            removidos = JSON.parse(
                localStorage.getItem("bandy_amigos_removidos") || "[]"
            );

            if (!Array.isArray(removidos)) {
                removidos = [];
            }
        } catch (error) {
            removidos = [];
        }

        if (removidos.map(String).includes(userId)) {
            localStorage.setItem(
                "bandy_amigos_removidos",
                JSON.stringify(
                    removidos.map(String).filter(id => id !== userId)
                )
            );

            // Apagar conversa antiga.
            [
                "bandy_messages_" + userId,
                "bandy_chat_" + userId,
                "chat_" + userId,
                "messages_" + userId
            ].forEach(key => localStorage.removeItem(key));

            // Impedir que a conversa de demonstração volte a aparecer.
            localStorage.setItem(
                "bandy_chat_reset_" + userId,
                "true"
            );

            // Apagar o contacto antigo.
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

            localStorage.setItem(
                "bandy_novos_contactos",
                JSON.stringify(
                    contactos.filter(item => String(item.id) !== userId)
                )
            );
        }

        const dataPedido = new Date().toISOString();

        const pedido = {
            destinatario: destinatario,
            mensagem: message,
            fotografia: selectedPhoto,
            data: dataPedido
        };

        console.log("Pedido de amizade enviado:", pedido);

        let pedidosEnviados = [];

        try {
            pedidosEnviados =
                JSON.parse(localStorage.getItem("pedidosEnviados")) || [];

            if (!Array.isArray(pedidosEnviados)) {
                pedidosEnviados = [];
            }
        } catch (error) {
            pedidosEnviados = [];
        }

        // Remover qualquer registo antigo deste ID.
        pedidosEnviados = pedidosEnviados.filter(function (amigo) {
            return String(amigo.id) !== userId;
        });

        // Guardar o pedido atual.
        pedidosEnviados.push({
            id: userId,
            nome: destinatario.nome || destinatario.name || "Novo contacto",
            telefone: destinatario.telefone || "",
            data: dataPedido
        });

        try {
            localStorage.setItem(
                "pedidosEnviados",
                JSON.stringify(pedidosEnviados)
            );
        } catch (error) {
            console.error("Erro ao guardar pedido:", error);
            alert("Não foi possível guardar o contacto.");
            return;
        }

        // Guardar contacto pendente para aparecer em Contactos.
        try {
            localStorage.setItem(
                "bandy_contacto_pendente",
                JSON.stringify({
                    id: userId,
                    nome: String(
                        destinatario.nome ||
                        destinatario.name ||
                        "Novo contacto"
                    ),
                    telefone: destinatario.telefone || "",
                    data: dataPedido
                })
            );
        } catch (error) {
            console.error("Erro ao guardar contacto pendente:", error);
            alert("Não foi possível guardar o contacto.");
            return;
        }

        successModal.style.display = "flex";
    });

    successButton.addEventListener("click", function () {
        successModal.style.display = "none";

        requestForm.reset();

        selectedPhoto = null;

        selectedAlbumPhoto.src = "";
        selectedPhotoContainer.style.display = "none";
        addPhotoButton.style.display = "flex";

        photoInput.value = "";

        sessionStorage.removeItem("fotoPedidoAmizade");
        sessionStorage.removeItem("destinatarioPedido");

        window.location.href = "contactos.html";
    });

    errorButton.addEventListener("click", function () {
        errorModal.style.display = "none";
        messageInput.focus();
    });
});