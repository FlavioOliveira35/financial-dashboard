const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para servir arquivos estáticos do frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Rota para buscar dados da Brapi
app.get('/api/quote/:tickers', async (req, res) => {
    const tickers = req.params.tickers;
    const token = req.query.token || '';
    const brapiUrl = `https://brapi.dev/api/quote/${tickers}?fundamental=true&dividends=true${token ? `&token=${token}` : ''}`;

    try {
        const response = await axios.get(brapiUrl);
        res.json(response.data);
    } catch (error) {
        console.error('Erro ao buscar dados da Brapi:', error.message);
        res.status(500).json({ error: 'Erro ao buscar dados da Brapi' });
    }
});

// Rota para a página inicial (servir o index.html)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

