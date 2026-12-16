import { useEffect, useState } from 'react';

const API = 'http://localhost:3000';

export default function App() {
  const [animais, setAnimais] = useState([]);
  const [form, setForm] = useState({ brinco: '', raca: '', sexo: 'M', lote_id: 1 });
  const [mensagem, setMensagem] = useState('');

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

  const mudar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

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
            <tr key={a.id}>
              <td>{a.brinco}</td>
              <td>{a.raca}</td>
              <td>{a.sexo}</td>
              <td>{new Date(a.data_entrada).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</td>
              <td>{a.lote}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}