
document.addEventListener("DOMContentLoaded", () => {
    const searchForm = document.querySelector(".search-form");
    const searchInput = document.querySelector('.search-form input[type="search"]');
    const searchButton = document.querySelector('.search-form button[type="button"]');
    const conversationList = document.querySelector(".conversation-list");

    if (!searchInput || !conversationList) return;

    const STORAGE_CONTACTS = "bandy_novos_contactos";
    const STORAGE_REMOVED = "bandy_amigos_removidos";
    const STORAGE_SENT = "pedidosEnviados";

    let rows = Array.from(
        conversationList.querySelectorAll(".conversation-row[data-user-id]")
    );

    function readArray(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(value) ? value : [];
        } catch {
            return [];
        }
    }

    function writeArray(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function getNewContacts() {
        return readArray(STORAGE_CONTACTS);
    }

    function saveNewContacts(list) {
        writeArray(STORAGE_CONTACTS, list);
    }

    function getRemovedFriends() {
        return readArray(STORAGE_REMOVED).map(String);
    }

    function normalizeText(value) {
        return String(value || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    }

    function addContactRow(contact) {
        const userId = String(contact.id || "");

        if (!userId || getRemovedFriends().includes(userId)) return;

        const existing = rows.find(
            row => String(row.dataset.userId) === userId
        );

        if (existing) {
            existing.dataset.removed = "false";
            existing.style.display = "";
            return;
        }

        const name = String(
            contact.nome || contact.name || "Novo contacto"
        );

        const row = document.createElement("div");
        row.className = "conversation-row";
        row.dataset.userId = userId;
        row.dataset.removed = "false";
        row.dataset.createdAt = String(contact.createdAt || Date.now());

        const profileLink = document.createElement("a");
        profileLink.className = "conversation";
        profileLink.href =
            "perfil_users.html?user=" + encodeURIComponent(userId);

        const avatar = document.createElement("div");
        avatar.className = "avatar";
        avatar.textContent = name.charAt(0).toUpperCase() || "?";

        const info = document.createElement("div");
        info.className = "conversation-info";

        const top = document.createElement("div");
        top.className = "conversation-top";

        const heading = document.createElement("h2");
        heading.textContent = name;

        top.appendChild(heading);

        const messageLine = document.createElement("div");
        messageLine.className = "message-line";

        const preview = document.createElement("p");
        preview.className = "last-message";
        preview.dataset.messagePreview = "";

        const time = document.createElement("span");
        time.className = "time";
        time.dataset.messageTime = "";

        messageLine.append(preview, time);
        info.append(top, messageLine);
        profileLink.append(avatar, info);

        const chatLink = document.createElement("a");
        chatLink.className = "chat-button";
        chatLink.href = "chat.html?user=" + encodeURIComponent(userId);
        chatLink.setAttribute("aria-label", "Abrir chat com " + name);
        chatLink.textContent = "💬";

        row.append(profileLink, chatLink);
        conversationList.appendChild(row);
        rows.push(row);
    }

    function limparDadosAmigoRemovido(userId) {
        userId = String(userId);

        saveNewContacts(
            getNewContacts().filter(
                contact => String(contact.id) !== userId
            )
        );

        writeArray(
            STORAGE_SENT,
            readArray(STORAGE_SENT).filter(
                item => String(item.id) !== userId
            )
        );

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

    function updateRemovedFriends() {
        const removed = getRemovedFriends();

        rows.forEach(row => {
            const userId = String(row.dataset.userId || "");
            const isRemoved = removed.includes(userId);

            row.dataset.removed = String(isRemoved);
            row.style.display = isRemoved ? "none" : "";
        });

        searchContacts();
    }

    function getChatMessages(userId) {
        const keys = [
            "bandy_messages_" + userId,
            "bandy_chat_" + userId,
            "chat_" + userId,
            "messages_" + userId
        ];

        for (const key of keys) {
            const raw = localStorage.getItem(key);
            if (!raw) continue;

            try {
                const parsed = JSON.parse(raw);

                if (Array.isArray(parsed)) return parsed;

                if (parsed && Array.isArray(parsed.messages)) {
                    return parsed.messages;
                }
            } catch {
                // Ignorar dados inválidos.
            }
        }

        return [];
    }

    function getMessageText(message) {
        if (typeof message === "string") return message;
        if (!message || typeof message !== "object") return "";

        return String(
            message.text ??
            message.content ??
            message.message ??
            message.body ??
            ""
        );
    }

    function getMessageDate(message) {
        if (!message || typeof message !== "object") return null;

        const value =
            message.timestamp ??
            message.time ??
            message.date ??
            message.createdAt;

        if (!value) return null;

        const date =
            typeof value === "string" && /^\d+$/.test(value)
                ? new Date(Number(value))
                : new Date(value);

        return Number.isNaN(date.getTime()) ? null : date;
    }

    function getLatestMessage(messages) {
        let latestMessage = messages[messages.length - 1];
        let latestDate = getMessageDate(latestMessage);

        messages.forEach(message => {
            const date = getMessageDate(message);

            if (date && (!latestDate || date > latestDate)) {
                latestMessage = message;
                latestDate = date;
            }
        });

        return {
            message: latestMessage,
            date: latestDate
        };
    }

    function formatMessageTime(date) {
        if (!date) return "";

        const now = new Date();

        if (date.toDateString() === now.toDateString()) {
            return date.toLocaleTimeString("pt-PT", {
                hour: "2-digit",
                minute: "2-digit"
            });
        }

        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);

        if (date.toDateString() === yesterday.toDateString()) {
            return "Ontem";
        }

        return date.toLocaleDateString("pt-PT", {
            day: "2-digit",
            month: "2-digit"
        });
    }

    function sortContacts() {
        rows.sort((a, b) => {
            const timeA = Number(a.dataset.sortTime || 0);
            const timeB = Number(b.dataset.sortTime || 0);
            return timeB - timeA;
        });

        rows.forEach(row => conversationList.appendChild(row));
    }

    function updateLastMessages() {
        rows.forEach(row => {
            const userId = String(row.dataset.userId || "");

            const preview = row.querySelector("[data-message-preview]");
            const timeElement = row.querySelector("[data-message-time]");

            const messages = getChatMessages(userId);
            const createdAt = Number(row.dataset.createdAt || 0);

            if (!messages.length) {
                if (preview) preview.textContent = "";
                if (timeElement) timeElement.textContent = "";

                row.dataset.sortTime = String(createdAt);
                return;
            }

            const latest = getLatestMessage(messages);

            if (preview) {
                preview.textContent = getMessageText(latest.message);
            }

            if (timeElement) {
                timeElement.textContent = formatMessageTime(latest.date);
            }

            row.dataset.sortTime = String(
                latest.date ? latest.date.getTime() : createdAt
            );
        });

        sortContacts();
        searchContacts();
    }

    const noResults = document.createElement("p");
    noResults.textContent = "Nenhum contacto encontrado.";

    Object.assign(noResults.style, {
        display: "none",
        textAlign: "center",
        color: "#77786D",
        padding: "20px"
    });

    conversationList.insertAdjacentElement("afterend", noResults);

    function searchContacts() {
        const searchValue = normalizeText(searchInput.value);
        let found = 0;

        rows.forEach(row => {
            const nameElement = row.querySelector(".conversation-top h2");
            if (!nameElement) return;

            const name = normalizeText(nameElement.textContent);
            const removed = row.dataset.removed === "true";

            const matches = name.includes(searchValue) && !removed;

            row.style.display = matches ? "" : "none";

            if (matches) found++;
        });

        noResults.style.display = found === 0 ? "block" : "none";
    }

    if (searchButton) {
        searchButton.addEventListener("click", searchContacts);
    }

    if (searchForm) {
        searchForm.addEventListener("submit", event => {
            event.preventDefault();
            searchContacts();
        });
    }

    searchInput.addEventListener("input", searchContacts);

    function processPendingContact() {
        let pending = null;

        try {
            pending = JSON.parse(
                localStorage.getItem("bandy_contacto_pendente") || "null"
            );
        } catch {
            pending = null;
        }

        if (!pending || !pending.id) return;

        const userId = String(pending.id);

        // Não restaurar um amigo que ainda está marcado como removido.
        if (getRemovedFriends().includes(userId)) {
            localStorage.removeItem("bandy_contacto_pendente");
            updateRemovedFriends();
            return;
        }

        const contacts = getNewContacts();

        const index = contacts.findIndex(
            contact => String(contact.id) === userId
        );

        if (index >= 0) {
            contacts[index] = {
                ...contacts[index],
                ...pending,
                id: userId,
                createdAt: contacts[index].createdAt || Date.now()
            };
        } else {
            contacts.push({
                ...pending,
                id: userId,
                createdAt: Date.now()
            });
        }

        saveNewContacts(contacts);

        const savedContact = contacts.find(
            contact => String(contact.id) === userId
        );

        addContactRow(savedContact);

        localStorage.removeItem("bandy_contacto_pendente");

        updateRemovedFriends();
        updateLastMessages();

        window.dispatchEvent(new Event("amizadesAtualizadas"));
    }

    function handleFriendRemoved(event) {
        const userId = event.detail && event.detail.userId;
        if (!userId) return;

        const id = String(userId);
        const removed = getRemovedFriends();

        if (!removed.includes(id)) {
            removed.push(id);
        }

        writeArray(STORAGE_REMOVED, removed);

        limparDadosAmigoRemovido(id);
        updateRemovedFriends();
        updateLastMessages();

        window.dispatchEvent(new Event("amizadesAtualizadas"));
    }

    window.addEventListener("storage", event => {
        if (event.key === STORAGE_REMOVED) {
            updateRemovedFriends();
        }

        if (event.key === STORAGE_CONTACTS) {
            getNewContacts().forEach(addContactRow);
            updateRemovedFriends();
            updateLastMessages();
        }

        if (
            event.key &&
            (
                event.key.startsWith("bandy_messages_") ||
                event.key.startsWith("bandy_chat_") ||
                event.key.startsWith("chat_") ||
                event.key.startsWith("messages_")
            )
        ) {
            updateLastMessages();
        }
    });

    window.addEventListener("amigoRemovido", handleFriendRemoved);

    window.addEventListener("amizadesAtualizadas", () => {
        getNewContacts().forEach(addContactRow);
        updateRemovedFriends();
        updateLastMessages();
    });

    window.addEventListener("mensagensAtualizadas", updateLastMessages);

    window.addEventListener("focus", () => {
        getNewContacts().forEach(addContactRow);
        updateRemovedFriends();
        updateLastMessages();
    });

    // Inicialização
    let savedContacts = getNewContacts();
    let changed = false;

    savedContacts = savedContacts.map(contact => {
        if (contact.createdAt) return contact;

        changed = true;

        return {
            ...contact,
            createdAt: Date.now()
        };
    });

    if (changed) {
        saveNewContacts(savedContacts);
    }

    savedContacts.forEach(addContactRow);

    updateRemovedFriends();
    updateLastMessages();

    setTimeout(processPendingContact, 2000);
});
