// Datos de eventos (simples, locales)
const events = [
    {
        id: 1,
        title: "Festival Arte Urbano",
        date: "2026-01-31 18:00",
        displayDate: "31 de Enero - 18:00 (Córdoba)",
        description: "Un festival lleno de música, arte y cultura urbana.",
        img: "img/evento1.jpg",
        price: 2500
    },
    {
        id: 2,
        title: "Concierto Indie",
        date: "2026-02-15 21:00",
        displayDate: "15 de Febrero - 21:00 (Buenos Aires)",
        description: "Una noche de música independiente con bandas emergentes.",
        img: "img/evento2.jpg",
        price: 3200
    }
];

// UTIL: obtener evento por id
function getEventById(id) {
    return events.find(e => String(e.id) === String(id));
}

// INDEX: nada dinámico aquí, los botones llevan a event.html?id=#
if (location.pathname.endsWith('index.html') || location.pathname === '/' || location.pathname.endsWith('/')) {
    // nothing to do
}

// EVENT PAGE
if (location.pathname.includes("event.html")) {
    const params = new URLSearchParams(location.search);
    const id = params.get("id") || '1';
    const event = getEventById(id);

    const container = document.getElementById("event-container");
    if (!event) {
        container.innerHTML = '<p>Evento no encontrado.</p>';
    } else {
        container.innerHTML = `
            <div class="event-detail">
                <img src="${event.img}" alt="${event.title}" />
                <h1>${event.title}</h1>
                <p>${event.description}</p>
                <p><strong>${event.displayDate}</strong></p>
                <p><strong>Precio: $${event.price.toLocaleString()}</strong></p>
                <button id="buyBtn">Comprar</button>
            </div>
        `;
        document.getElementById('buyBtn').addEventListener('click', () => goCheckout(event.id));
    }
}

function goCheckout(id) {
    localStorage.setItem("eventId", id);
    location.href = "checkout.html";
}

// CHECKOUT PAGE
if (location.pathname.includes("checkout.html")) {
    const eventId = localStorage.getItem("eventId");
    const event = getEventById(eventId || 1);
    const summary = document.getElementById("summary");
    summary.innerHTML = `
        <strong>Evento:</strong> ${event.title} <br/>
        <strong>Cuando:</strong> ${event.displayDate} <br/>
        <strong>Precio:</strong> $${event.price.toLocaleString()}
    `;

    document.getElementById("checkout-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();

        if (!name || !email) {
            alert("Completá nombre y correo.");
            return;
        }

        // Simulamos pago: en producción acá integrarías MercadoPago u otra pasarela
        const ticketData = {
            id: Math.floor(Math.random()*900000)+100000,
            name,
            email,
            eventId: event.id,
            eventTitle: event.title,
            eventDate: event.displayDate,
            purchasedAt: new Date().toISOString()
        };

        localStorage.setItem("ticket", JSON.stringify(ticketData));
        location.href = "ticket.html";
    });
}

// TICKET PAGE
if (location.pathname.includes("ticket.html")) {
    const ticket = JSON.parse(localStorage.getItem("ticket") || "null");
    if (!ticket) {
        document.getElementById("ticket").innerHTML = '<p>No hay ticket generado. Volvé al listado.</p>';
    } else {
        document.getElementById("ticket-event").innerText = ticket.eventTitle;
        document.getElementById("ticket-name").innerText = 'Titular: ' + ticket.name;
        document.getElementById("ticket-date").innerText = 'Fecha: ' + ticket.eventDate + ' | Código: ' + ticket.id;

        // Generar QR con la data mínima
        const qrPayload = {
            ticketId: ticket.id,
            name: ticket.name,
            event: ticket.eventTitle,
            date: ticket.eventDate
        };

        if (window.QRCode && QRCode.toDataURL) {
            QRCode.toDataURL(JSON.stringify(qrPayload)).then(url => {
                document.getElementById("qrcode").src = url;
            }).catch(err => {
                console.error(err);
            });
        } else {
            // si falla la librería, mostrar texto
            const img = document.getElementById("qrcode");
            img.alt = "QR no disponible";
            img.style.display = 'none';
        }
    }
}
