import { useEffect, useState } from 'react';

const API = 'http://localhost:3000';

export default function App() {
  const [animais, setAnimais] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [form, setForm] = useState({ brinco: '', raca: '', sexo: 'M', lote_id: '' });
  const [loteForm, setLoteForm] = useState({ nome: '', curral: '' });
  const [editandoId, setEditandoId] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const [animalSelecionado, setAnimalSelecionado] = useState(null);
  const [pesagens, setPesagens] = useState([]);
  const [peso, setPeso] = useState('');

  async function carregar() {
    const resp = await fetch(`${API}/animais`);
    const dados = await resp.json();
    setAnimais(dados);
    return dados;
  }

  async function carregarLotes(loteSelecionado = '') {
    const resp = await fetch(`${API}/lotes`);
    const dados = await resp.json();
    setLotes(dados);
    setForm((atual) => ({
      ...atual,
      lote_id: loteSelecionado || atual.lote_id || (dados[0] ? String(dados[0].id) : ''),
    }));
  }

  useEffect(() => {
    carregar();
    carregarLotes();
  }, []);

  async function cadastrarLote(e) {
    e.preventDefault();
    const resp = await fetch(`${API}/lotes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loteForm),
    });
    const dados = await resp.json();
    if (!resp.ok) return setMensagem(dados.erro);
    setMensagem(`Lote ${dados.nome} cadastrado!`);
    setLoteForm({ nome: '', curral: '' });
    carregarLotes(String(dados.id));
  }

  async function cadastrar(e) {
    e.preventDefault();
    const atualizando = editandoId !== null;
    const resp = await fetch(`${API}/animais${atualizando ? `/${editandoId}` : ''}`, {
      method: atualizando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, lote_id: Number(form.lote_id) }),
    });
    const dados = await resp.json();
    if (!resp.ok) return setMensagem(dados.erro);
    setMensagem(atualizando ? `Animal ${dados.brinco} atualizado!` : `Animal ${dados.brinco} cadastrado!`);
    setEditandoId(null);
    setForm({ brinco: '', raca: '', sexo: 'M', lote_id: String(dados.lote_id || '') });
    const lista = await carregar();
    if (atualizando) {
      setAnimalSelecionado(lista.find((animal) => animal.id === dados.id) || null);
    }
    carregarLotes();
  }

  function editarAnimal() {
    setEditandoId(animalSelecionado.id);
    setForm({
      brinco: animalSelecionado.brinco,
      raca: animalSelecionado.raca || '',
      sexo: animalSelecionado.sexo,
      lote_id: String(animalSelecionado.lote_id || ''),
    });
    setMensagem('');
  }

  async function excluirAnimal() {
    if (!window.confirm(`Tem certeza que deseja excluir o animal ${animalSelecionado.brinco}?`)) return;

    const resp = await fetch(`${API}/animais/${animalSelecionado.id}`, { method: 'DELETE' });
    const dados = await resp.json();
    if (!resp.ok) return setMensagem(dados.erro);
    setMensagem(`Animal ${animalSelecionado.brinco} excluído.`);
    setAnimalSelecionado(null);
    setPesagens([]);
    setEditandoId(null);
    setForm({ brinco: '', raca: '', sexo: 'M', lote_id: form.lote_id });
    carregar();
    carregarLotes();
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setForm({ brinco: '', raca: '', sexo: 'M', lote_id: form.lote_id });
    setMensagem('');
  }

  async function selecionarAnimal(animal) {
    if (editandoId !== null && editandoId !== animal.id) {
      cancelarEdicao();
    }
    setAnimalSelecionado(animal);
    setPesagens([]);
    setPeso('');
    const resp = await fetch(`${API}/animais/${animal.id}/pesagens`);
    setPesagens(await resp.json());
  }

  async function registrarPesagem(e) {
    e.preventDefault();
    const resp = await fetch(`${API}/animais/${animalSelecionado.id}/pesagens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ peso_kg: Number(peso) }),
    });
    const dados = await resp.json();
    if (!resp.ok) return setMensagem(dados.erro);
    setMensagem(`Pesagem de ${animalSelecionado.brinco} registrada!`);
    setPeso('');
    selecionarAnimal(animalSelecionado);
  }

  const mudar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });
  const ganhoTotal = pesagens.length > 1
    ? Number(pesagens[pesagens.length - 1].peso_kg) - Number(pesagens[0].peso_kg)
    : 0;

  return (
    <div style={{ maxWidth: 700, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h1>🐂 Rastreio de Brincos</h1>

      <section style={{ marginBottom: 24 }}>
        <h2>Cadastro de lotes</h2>
        <form onSubmit={cadastrarLote} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input
            placeholder="Nome do lote"
            value={loteForm.nome}
            onChange={(e) => setLoteForm({ ...loteForm, nome: e.target.value })}
            required
          />
          <input
            placeholder="Curral"
            value={loteForm.curral}
            onChange={(e) => setLoteForm({ ...loteForm, curral: e.target.value })}
          />
          <button type="submit">Cadastrar lote</button>
        </form>

        {lotes.length === 0 ? (
          <p>Nenhum lote cadastrado.</p>
        ) : (
          <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr><th>Lote</th><th>Curral</th><th>Animais</th></tr>
            </thead>
            <tbody>
              {lotes.map((lote) => (
                <tr key={lote.id}>
                  <td>{lote.nome}</td>
                  <td>{lote.curral || '—'}</td>
                  <td>{lote.quantidade_animais}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <h2>{editandoId !== null ? 'Editar animal' : 'Cadastrar animal'}</h2>
      <form onSubmit={cadastrar} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input placeholder="Brinco" value={form.brinco} onChange={mudar('brinco')} required />
        <input placeholder="Raça" value={form.raca} onChange={mudar('raca')} />
        <select value={form.sexo} onChange={mudar('sexo')}>
          <option value="M">Macho</option>
          <option value="F">Fêmea</option>
        </select>
        <select value={form.lote_id} onChange={mudar('lote_id')} required>
          <option value="">Selecione um lote</option>
          {lotes.map((lote) => (
            <option key={lote.id} value={lote.id}>{lote.nome}</option>
          ))}
        </select>
        <button type="submit" disabled={lotes.length === 0}>
          {editandoId !== null ? 'Salvar alterações' : 'Cadastrar'}
        </button>
        {editandoId !== null && <button type="button" onClick={cancelarEdicao}>Cancelar</button>}
      </form>

      {mensagem && <p><b>{mensagem}</b></p>}

      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>Brinco</th><th>Raça</th><th>Sexo</th><th>Entrada</th><th>Lote</th></tr>
        </thead>
        <tbody>
          {animais.map((a) => (
            <tr
              key={a.id}
              onClick={() => selecionarAnimal(a)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') selecionarAnimal(a);
              }}
              tabIndex={0}
              aria-label={`Ver pesagens do animal ${a.brinco}`}
              style={{
                cursor: 'pointer',
                background: animalSelecionado?.id === a.id ? '#173b63' : 'white',
                color: animalSelecionado?.id === a.id ? 'white' : 'inherit',
              }}
            >
              <td>{a.brinco}</td>
              <td>{a.raca}</td>
              <td>{a.sexo}</td>
              <td>{new Date(a.data_entrada).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
              <td>{a.lote}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {animalSelecionado && (
        <section style={{ marginTop: 24 }}>
          <h2>Pesagens do animal {animalSelecionado.brinco}</h2>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
            <button type="button" onClick={editarAnimal}>Editar</button>
            <button type="button" onClick={excluirAnimal}>Excluir</button>
          </div>
          <p>
            Ganho de peso total desde a primeira pesagem:{' '}
            <b>{ganhoTotal.toFixed(2)} kg</b>
          </p>

          <form onSubmit={registrarPesagem} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Peso (kg)"
              value={peso}
              onChange={(e) => setPeso(e.target.value)}
              required
            />
            <button type="submit">Registrar peso</button>
          </form>

          {pesagens.length === 0 ? (
            <p>Nenhuma pesagem registrada.</p>
          ) : (
            <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr><th>Data</th><th>Peso (kg)</th></tr>
              </thead>
              <tbody>
                {pesagens.map((pesagem) => (
                  <tr key={pesagem.id}>
                    <td>{new Date(pesagem.data).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
                    <td>{Number(pesagem.peso_kg).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}