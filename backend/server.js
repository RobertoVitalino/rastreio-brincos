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
    'SELECT * FROM pesagens WHERE animal_id = $1 ORDER BY data, id',
    [req.params.id]
  );
  res.json(rows);
});

// Registrar pesagem de um animal
app.post('/animais/:id/pesagens', async (req, res) => {
  const peso = Number(req.body.peso_kg);
  if (!Number.isFinite(peso) || peso <= 0) {
    return res.status(400).json({ erro: 'Informe um peso válido maior que zero' });
  }

  try {
    const { rows } = await db.query(
      'INSERT INTO pesagens (animal_id, peso_kg) VALUES ($1, $2) RETURNING *',
      [req.params.id, peso]
    );
    res.status(201).json(rows[0]);
  } catch (erro) {
    if (erro.code === '23503') {
      return res.status(404).json({ erro: 'Animal não encontrado' });
    }
    res.status(500).json({ erro: 'Erro ao registrar pesagem' });
  }
});

app.listen(3000, () => console.log('API rodando em http://localhost:3000'));