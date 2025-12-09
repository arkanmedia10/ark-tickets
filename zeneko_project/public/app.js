function selectEvent(id) {
    const events = {
        1: {
            title: "Fiesta Electrónica - Summer Fest",
            price: 5000
        },
        2: {
            title: "Zeneko Urban Night",
            price: 7500
        }
    };

    const event = events[id];

    // Crear preferencia de Mercado Pago
    fetch("/create_preference", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(event)
    })
    .then(res => res.json())
    .then(data => {
        // Redirigir al checkout oficial
        window.location.href = data.init_point;
    });
}
