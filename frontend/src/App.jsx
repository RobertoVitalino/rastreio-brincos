import { useEffect, useState } from 'react';

const API = 'http://localhost:3000';

export default function App() {
  const [animais, setAnimais] = useState([]);
  const [form, setForm] = useState({ brinco: '', raca: '', sexo: 'M', lote_id: 1 });
  const [mensagem, setMensagem] = useState('');
  const [animalSelecionado, setAnimalSelecionado] = useState(null);
  const [pesagens, setPesagens] = useState([]);
  const [peso, setPeso] = useState('');

  async function carregar() {
    const resp = await fetch(`${API}/animais`);
    setAnimais(await resp.json());
  }

  useEffect(() => { carregar(); }, []);

  async function cadastrar(e) {
    e.preventDefault();
    const resp = await fetch(`${API}/animais`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const dados = await resp.json();
    if (!resp.ok) return setMensagem(dados.erro);
    setMensagem(`Animal ${dados.brinco} cadastrado!`);
    setForm({ ...form, brinco: '', raca: '' });
    carregar();
  }

  async function selecionarAnimal(animal) {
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

      <form onSubmit={cadastrar} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input placeholder="Brinco" value={form.brinco} onChange={mudar('brinco')} required />
        <input placeholder="Raça" value={form.raca} onChange={mudar('raca')} />
        <select value={form.sexo} onChange={mudar('sexo')}>
          <option value="M">Macho</option>
          <option value="F">Fêmea</option>
        </select>
        <button type="submit">Cadastrar</button>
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