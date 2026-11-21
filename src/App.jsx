import { useEffect, useState } from 'react';
import { apiDelete, apiGet } from './api.js';
import { filtrarLancamentos } from './utils/filtrar.js';
import Cabecalho from './components/Cabecalho.jsx';
import Busca from './components/Busca.jsx';
import FormLancamento from './components/FormLancamento.jsx';
import ListaLancamentos from './components/ListaLancamentos.jsx';

export default function App() {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioId, setUsuarioId] = useState('');
  const [lancamentos, setLancamentos] = useState([]);
  const [contas, setContas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [editando, setEditando] = useState(null);
  const [erroAcao, setErroAcao] = useState('');

  // 1) Ao abrir a página: carrega os usuários e escolhe o primeiro.
  useEffect(() => {
    const controller = new AbortController();

    async function carregarUsuarios() {
      try {
        const lista = await apiGet('/usuarios', controller.signal);
        setUsuarios(lista);

        if (lista.length > 0) {
          setUsuarioId((atual) => atual || lista[0]._id);
        } else {
          setCarregando(false);
        }
      } catch (e) {
        if (e.name === 'AbortError') return;
        setErro(e.message);
        setCarregando(false);
      }
    }

    carregarUsuarios();
    return () => controller.abort();
  }, [tentativa]);

  // 2) Sempre que o usuário muda: carrega lançamentos, contas e categorias dele.
  useEffect(() => {
    if (!usuarioId) return;

    const controller = new AbortController();

    async function carregarDados() {
      setCarregando(true);
      setErro('');

      try {
        const [listaLancamentos, listaContas, listaCategorias] = await Promise.all([
          apiGet(`/lancamentos?usuarioId=${usuarioId}`, controller.signal),
          apiGet(`/contas?usuarioId=${usuarioId}`, controller.signal),
          apiGet(`/categorias?usuarioId=${usuarioId}`, controller.signal),
        ]);

        setLancamentos(listaLancamentos);
        setContas(listaContas);
        setCategorias(listaCategorias);
      } catch (e) {
        if (e.name === 'AbortError') return;
        setErro(e.message);
      } finally {
        // Se esta requisição foi cancelada, a nova já cuida do estado de carregamento.
        if (!controller.signal.aborted) setCarregando(false);
      }
    }

    carregarDados();
    return () => controller.abort();
  }, [usuarioId, tentativa]);

  // Chamado pelo formulário quando a API salvou (POST ou PUT).
  // Se o lançamento já existe na lista, troca ele (map); se não, entra no começo.
  // Nos dois casos, sem refazer o GET.
  function salvarLancamento(salvo) {
    setLancamentos((atual) => {
      const existe = atual.some((l) => l._id === salvo._id);
      return existe
        ? atual.map((l) => (l._id === salvo._id ? salvo : l))
        : [salvo, ...atual];
    });
    setEditando(null);
  }

  function iniciarEdicao(lancamento) {
    setErroAcao('');
    setEditando(lancamento);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // o formulário fica no topo
  }

  async function excluirLancamento(lancamento) {
    const rotulo = lancamento.descricao || 'este lançamento';
    if (!window.confirm(`Excluir ${rotulo}?`)) return;

    setErroAcao('');
    try {
      await apiDelete(`/lancamentos/${lancamento._id}`);
      setLancamentos((atual) => atual.filter((l) => l._id !== lancamento._id)); // RF04
      if (editando?._id === lancamento._id) setEditando(null);
    } catch (e) {
      setErroAcao(e.message);
    }
  }

  function mudarUsuario(id) {
    setEditando(null);
    setErroAcao('');
    setUsuarioId(id);
  }

  const visiveis = filtrarLancamentos(lancamentos, busca);
  const semUsuarios = !carregando && !erro && usuarios.length === 0;

  return (
    <>
      <Cabecalho usuarios={usuarios} usuarioId={usuarioId} onMudarUsuario={mudarUsuario} />

      <main>
        {semUsuarios ? (
          <p className="estado">
            Nenhum usuário cadastrado. Crie um pela API (POST /api/v1/usuarios) e recarregue a página.
          </p>
        ) : (
          <>
            {usuarioId && !carregando && !erro && (
              <FormLancamento
                key={`${usuarioId}-${editando?._id ?? 'novo'}`}
                usuarioId={usuarioId}
                contas={contas}
                categorias={categorias}
                edicao={editando}
                onSalvo={salvarLancamento}
                onCancelar={() => setEditando(null)}
              />
            )}
            <Busca valor={busca} onChange={setBusca} />
            {erroAcao && (
              <p className="form__erro" role="alert">
                {erroAcao}
              </p>
            )}
            <ListaLancamentos
              lancamentos={visiveis}
              total={lancamentos.length}
              busca={busca}
              contas={contas}
              categorias={categorias}
              carregando={carregando}
              erro={erro}
              onTentarNovamente={() => setTentativa((n) => n + 1)}
              onEditar={iniciarEdicao}
              onExcluir={excluirLancamento}
            />
          </>
        )}
      </main>
    </>
  );
}