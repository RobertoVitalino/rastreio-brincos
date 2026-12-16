const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const db = new Pool({ database: 'rastreio_brincos' });

// Listar lotes com a quantidade de animais
app.get('/lotes', async (req, res) => {
  const { rows } = await db.query(`
    SELECT l.*, COUNT(a.id)::int AS quantidade_animais
    FROM lotes l LEFT JOIN animais a ON a.lote_id = l.id
    GROUP BY l.id
    ORDER BY l.nome`);
  res.json(rows);
});

// Cadastrar lote
app.post('/lotes', async (req, res) => {
  const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : '';
  const curral = typeof req.body.curral === 'string' ? req.body.curral.trim() : '';
  if (!nome) {
    return res.status(400).json({ erro: 'Informe o nome do lote' });
  }

  try {
    const { rows } = await db.query(
      'INSERT INTO lotes (nome, curral) VALUES ($1, $2) RETURNING *',
      [nome, curral || null]
    );
    res.status(201).json(rows[0]);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao cadastrar lote' });
  }
});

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

// Atualizar dados de um animal
app.put('/animais/:id', async (req, res) => {
  const { brinco, raca, sexo, lote_id } = req.body;
  try {
    const { rows } = await db.query(
      'UPDATE animais SET brinco = $1, raca = $2, sexo = $3, lote_id = $4 WHERE id = $5 RETURNING *',
      [brinco, raca, sexo, lote_id, req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ erro: 'Animal não encontrado' });
    }
    res.json(rows[0]);
  } catch (erro) {
    if (erro.code === '23505') {
      return res.status(400).json({ erro: 'Brinco já cadastrado' });
    }
    if (erro.code === '23503') {
      return res.status(400).json({ erro: 'Lote não encontrado' });
    }
    if (erro.code === '23514') {
      return res.status(400).json({ erro: 'Sexo inválido' });
    }
    res.status(500).json({ erro: 'Erro ao atualizar animal' });
  }
});

// Excluir animal
app.delete('/animais/:id', async (req, res) => {
  const { rows } = await db.query(
    'DELETE FROM animais WHERE id = $1 RETURNING *',
    [req.params.id]
  );
  if (rows.length === 0) {
    return res.status(404).json({ erro: 'Animal não encontrado' });
  }
  res.json({ mensagem: 'Animal excluído', animal: rows[0] });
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