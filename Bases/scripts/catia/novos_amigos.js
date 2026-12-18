
document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("searchInput");
    const resultsList = document.getElementById("searchResultsList");
    const noResults = document.getElementById("noSearchResults");
    const resultsSection = document.getElementById("searchResults");

    const utilizadores = [
        { nome: "Maria", id: "maria", telefone: "910000001" },
        { nome: "Filipe", id: "filipe", telefone: "910000002" },
        { nome: "Ana", id: "ana", telefone: "910000003" },
        { nome: "Santiago", id: "santiago", telefone: "910000004" },
        { nome: "Martim", id: "martim", telefone: "910000005" },
        { nome: "User 352", id: "352", telefone: "910000352" },
        { nome: "User 3721", id: "3721", telefone: "910003721" },
        { nome: "User 888", id: "888", telefone: "910000888" },
        { nome: "User 118", id: "118", telefone: "910000118" },
        { nome: "User 111", id: "111", telefone: "910000111" },
        { nome: "Beatriz", id: "1007", telefone: "917890007" },
        { nome: "Carolina", id: "1008", telefone: "917890008" },
        { nome: "Diogo", id: "1009", telefone: "917890009" },
        { nome: "Leonor", id: "1010", telefone: "917890010" },
        { nome: "Rafael", id: "1011", telefone: "917890011" },
        { nome: "Matilde", id: "1012", telefone: "917890012" },
        { nome: "Tomás", id: "1013", telefone: "917890013" },
        { nome: "Gabriel", id: "1014", telefone: "917890014" },
        { nome: "Mariana", id: "1015", telefone: "917890015" },
        { nome: "Duarte", id: "1016", telefone: "917890016" },
        { nome: "Inês", id: "1005", telefone: "916789012" },
        { nome: "Miguel", id: "1006", telefone: "917890123" },
        { nome: "João", id: "1002", telefone: "913456789" },
        { nome: "Pedro", id: "1003", telefone: "914567890" },
        { nome: "Sofia", id: "1004", telefone: "915678901" },
        { nome: "Alice", id: "1017", telefone: "917890017" },
        { nome: "David", id: "1018", telefone: "917890018" },
        { nome: "Lara", id: "1019", telefone: "917890019" },
        { nome: "Tiago", id: "1020", telefone: "917890020" },
        { nome: "Mafalda", id: "1021", telefone: "917890021" }
    ];

    const STORAGE_CONTACTS = "bandy_novos_contactos";
    const STORAGE_REMOVED = "bandy_amigos_removidos";
    const STORAGE_SENT = "pedidosEnviados";
    // 读取数组数据
    function readArray(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    function writeArray(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function getRemoved() {
        return readArray(STORAGE_REMOVED).map(String);
    }

    function getContacts() {
        return readArray(STORAGE_CONTACTS);
    }

    function getSent() {
        return readArray(STORAGE_SENT);
    }

    function normalize(value) {
        return String(value || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    // 检查现有卡片的 ID
    function getCardUserId(card) {
        if (!card) return "";

        if (card.dataset.userId) {
            return String(card.dataset.userId);
        }
        // 尝试从描述或标题中提取 ID
        const description = card.querySelector(".user-info p");
        const name = card.querySelector(".user-info h3");

        const descriptionText = description
            ? description.textContent
            : "";

        const nameText = name
            ? name.textContent.trim()
            : "";

        const idMatch = descriptionText.match(
            /ID\s*:\s*([A-Za-z0-9_-]+)/i
        );
        // 如果描述中有 ID，则使用它
        if (idMatch) {
            card.dataset.userId = idMatch[1];
            return idMatch[1];
        }

        const knownUser = utilizadores.find(
            user => normalize(user.nome) === normalize(nameText)
        );
        // 如果名字匹配，则使用已知用户的 ID
        if (knownUser) {
            card.dataset.userId = String(knownUser.id);
            return String(knownUser.id);
        }

        const nameMatch = nameText.match(
            /^User\s+([A-Za-z0-9_-]+)$/i
        );

        if (nameMatch) {
            card.dataset.userId = nameMatch[1];
            return nameMatch[1];
        }

        return "";
    }
// Sincronizar os amigos já adicionados.
    function renderAcceptedContacts() {
        const acceptedList = document.getElementById("acceptedList");
        if (!acceptedList) return;

        const removedIds = getRemoved();
        const contacts = getContacts();

        // 删除已经移除的好友卡片 
        Array.from(
            acceptedList.querySelectorAll(".user-card")
        ).forEach(card => {
            const userId = getCardUserId(card);

            if (userId && removedIds.includes(userId)) {
                card.remove();
            }
        });

        // 只显示还存在的好友 
        contacts.forEach(contact => {
            const userId = String(contact.id || "");

            if (!userId || removedIds.includes(userId)) {
                return;
            }

            const exists = Array.from(
                acceptedList.querySelectorAll(".user-card")
            ).some(card => getCardUserId(card) === userId);

            if (exists) return;

            const nome = String(
                contact.nome || contact.name || "Novo contacto"
            );

            const card = document.createElement("div");
            card.className = "user-card";
            card.dataset.userId = userId;

            const avatar = document.createElement("div");
            avatar.className = "user-avatar";
            avatar.textContent = nome.charAt(0).toUpperCase() || "?";

            const info = document.createElement("div");
            info.className = "user-info";

            const title = document.createElement("h3");
            title.textContent = nome;

            const description = document.createElement("p");
            description.textContent = "ID: " + userId;

            const label = document.createElement("span");
            label.className = "added-label";
            label.textContent = "✓ Adicionado";

            info.append(title, description);
            card.append(avatar, info, label);

            acceptedList.appendChild(card);
        });
    }

    // 同步待处理的好友请求列表（包括已接受和已删除的请求）
    function syncPendingRequests() {
        const pendingList = document.getElementById("pendingList");
        const emptyPending = document.getElementById("emptyPending");

        if (!pendingList) return;

        const contactIds = getContacts().map(
            contact => String(contact.id)
        );

        const removedIds = getRemoved();

        Array.from(
            pendingList.querySelectorAll(".user-card")
        ).forEach(card => {
            const userId = getCardUserId(card);

            if (
                userId &&
                (
                    contactIds.includes(userId) ||
                    removedIds.includes(userId)
                )
            ) {
                card.remove();
            }
        });

        if (emptyPending) {
            emptyPending.style.display =
                pendingList.querySelector(".user-card")
                    ? "none"
                    : "block";
        }
    }
    
    function syncFriendLists() {
        renderAcceptedContacts();
        syncPendingRequests();
    }

    // 清除聊天记录 
    function clearConversation(id) {
        const userId = String(id);

        [
            "bandy_messages_" + userId,
            "bandy_chat_" + userId,
            "chat_" + userId,
            "messages_" + userId
        ].forEach(key => localStorage.removeItem(key));

        localStorage.setItem(
            "bandy_chat_reset_" + userId,
            "true"
        );
    }
    //删除已删除好友的所有数据，包括联系人、已发送请求和聊天记录
    function purgeRemovedUserData(id) {
        const userId = String(id);

        writeArray(
            STORAGE_CONTACTS,
            getContacts().filter(
                contact => String(contact.id) !== userId
            )
        );

        writeArray(
            STORAGE_SENT,
            getSent().filter(
                item => String(item.id) !== userId
            )
        );

        clearConversation(userId);
    }
    // 检查用户是否已经是好友
    function isAlreadyFriend(user) {
        const userId = String(user.id);

        if (getRemoved().includes(userId)) {
            return false;
        }

        const saved = getContacts().some(
            contact => String(contact.id) === userId
        );

        const baseContacts = [
            "maria",
            "filipe",
            "ana",
            "santiago",
            "martim"
        ];

        return saved || baseContacts.includes(userId);
    }
    // 检查用户是否已经发送过好友请求
    function hasSentRequest(user) {
        const userId = String(user.id);

        if (getRemoved().includes(userId)) {
            return false;
        }

        return getSent().some(
            item => String(item.id) === userId
        );
    }

    // 搜索结果展示状态
    function renderResults(query) {
            // 如果没有搜索结果列表或结果区域，则直接返回
        if (!resultsList || !resultsSection) return;

        resultsList.innerHTML = "";

        if (!query) {
            resultsSection.style.display = "none";

            if (noResults) {
                noResults.style.display = "none";
            }

            return;
        }
        // 过滤匹配的用户
        const matches = utilizadores.filter(user => {
            const nameMatches = normalize(user.nome).includes(query);

            const idMatches = /^\d+$/.test(query)
                ? String(user.id).startsWith(query)
                : String(user.id).toLowerCase().includes(query);

            return nameMatches || idMatches;
        });

        resultsSection.style.display = "block";
        // 显示或隐藏“没有结果”提示
        if (noResults) {
            noResults.style.display =
                matches.length ? "none" : "block";
        }
        // 渲染匹配的用户卡片
        matches.forEach(user => {
            const card = document.createElement("div");
            card.className = "user-card";
            card.dataset.userId = String(user.id);

            const info = document.createElement("div");
            info.className = "user-info";

            const name = document.createElement("h3");
            name.textContent = user.nome;

            const description = document.createElement("p");
            description.textContent = "ID: " + user.id;

            info.append(name, description);

            const button = document.createElement("button");
            button.className = "action-button";
            // 根据用户状态设置按钮文本和行为
            if (isAlreadyFriend(user)) {
                button.textContent = "Adicionado";
                button.classList.add("sent-button");
                button.disabled = true;

            } else if (hasSentRequest(user)) {
                button.textContent = "Pedido enviado";
                button.classList.add("sent-button");
                button.disabled = true;

            } else {
                button.textContent = "Enviar pedido";

                button.addEventListener("click", function () {
                    if (getRemoved().includes(String(user.id))) {
                        purgeRemovedUserData(user.id);
                    }

                    sessionStorage.setItem(
                        "destinatarioPedido",
                        JSON.stringify(user)
                    );

                    sessionStorage.setItem(
                        "paginaOrigemPedido",
                        window.location.href
                    );

                    window.location.href = "pedido_amizade.html";
                });
            }

            card.append(info, button);
            resultsList.appendChild(card);
        });
    }
    // 监听搜索输入框的变化，实时更新搜索结果
    if (searchInput) {
        searchInput.addEventListener("input", function () {
            renderResults(normalize(this.value));
        });
    }

    // 接受好友请求并保存联系人 
    window.aceitarPedido = function (button) {
        const card = button && button.closest(".user-card");

        if (!card) return;

        const nameElement = card.querySelector(".user-info h3");

        const nome = nameElement
            ? nameElement.textContent.trim()
            : "Novo contacto";

        const userId = getCardUserId(card);

        if (!userId) {
            alert("Não foi possível identificar este utilizador.");
            return;
        }

        const amigo = {
            id: String(userId),
            nome: nome,
            name: nome,
            telefone: "",
            data: new Date().toISOString(),
            origem: "pedido_recebido"
        };

        // 允许重新添加之前删除的好友 
        writeArray(
            STORAGE_REMOVED,
            getRemoved().filter(id => id !== String(userId))
        );

        writeArray(
            STORAGE_SENT,
            getSent().filter(
                item => String(item.id) !== String(userId)
            )
        );

        const contacts = getContacts();

        const index = contacts.findIndex(
            item => String(item.id) === String(userId)
        );

        if (index >= 0) {
            contacts[index] = {
                ...contacts[index],
                ...amigo
            };
        } else {
            contacts.push(amigo);
        }

        writeArray(STORAGE_CONTACTS, contacts);

        localStorage.setItem(
            "bandy_contacto_pendente",
            JSON.stringify(amigo)
        );

        card.remove();

        syncFriendLists();

        if (searchInput && searchInput.value.trim()) {
            renderResults(normalize(searchInput.value));
        }

        window.dispatchEvent(new Event("amizadesAtualizadas"));
    };

    // 同步其他页面或标签页的更改 
    window.addEventListener("storage", function (event) {
        if (
            [
                STORAGE_CONTACTS,
                STORAGE_SENT,
                STORAGE_REMOVED
            ].includes(event.key)
        ) {
            syncFriendLists();

            if (searchInput && searchInput.value.trim()) {
                renderResults(normalize(searchInput.value));
            }
        }
    });

    // 页面重新获得焦点时更新好友列表 
    window.addEventListener("focus", function () {
        syncFriendLists();

        if (searchInput && searchInput.value.trim()) {
            renderResults(normalize(searchInput.value));
        }
    });

    // 同一页面的好友发生变化时更新列表 
    window.addEventListener("amizadesAtualizadas", function () {
        syncFriendLists();

        if (searchInput && searchInput.value.trim()) {
            renderResults(normalize(searchInput.value));
        }
    });

    // 初始化好友列表 
    syncFriendLists();
});
