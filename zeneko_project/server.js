import express from "express";
import mercadopago from "mercadopago";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

mercadopago.configure({
    access_token: process.env.MP_ACCESS_TOKEN
});

// Crear compra
app.post("/create_preference", async (req, res) => {
    try {
        const { title, price } = req.body;

        const preference = {
            items: [
                {
                    title: title,
                    quantity: 1,
                    currency_id: "ARS",
                    unit_price: price
                }
            ],
            back_urls: {
                success: `${process.env.BASE_URL}/success.html`,
                failure: `${process.env.BASE_URL}/failure.html`,
                pending: `${process.env.BASE_URL}/pending.html`
            },
            auto_return: "approved"
        };

        const response = await mercadopago.preferences.create(preference);
        res.json({ init_point: response.body.init_point });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(process.env.PORT, () => {
    console.log(`Servidor funcionando en ${process.env.PORT}`);
});