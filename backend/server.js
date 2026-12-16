const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const db = new Pool({ database: 'rastreio_brincos' });

// Listar animais com o nome do lote
app.get('/animais', async (req, res) => {
  const { rows } = await db.query(`
    SELECT a.*, l.nome AS lote
    FROM animais a LEFT JOIN lotes l ON l.id = a.lote_id
    ORDER BY a.brinco`);
  res.json(rows);
});

// Cadastrar animal
app.post('/animais', async (req, res) => {
  const { brinco, raca, sexo, lote_id } = req.body;
  try {
    const { rows } = await db.query(
      'INSERT INTO animais (brinco, raca, sexo, lote_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [brinco, raca, sexo, lote_id]
    );
    res.status(201).json(rows[0]);
  } catch (erro) {
    if (erro.code === '23505') {
      return res.status(400).json({ erro: 'Brinco já cadastrado' });
    }
    res.status(500).json({ erro: 'Erro ao cadastrar' });
  }
});

// Histórico de pesagens de um animal
app.get('/animais/:id/pesagens', async (req, res) => {
  const { rows } = await db.query(
    'SELECT * FROM pesagens WHERE animal_id = $1 ORDER BY data',
    [req.params.id]
  );
  res.json(rows);
});

app.listen(3000, () => console.log('API rodando em http://localhost:3000'));