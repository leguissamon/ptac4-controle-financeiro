import { useState } from 'react';
import { apiPost, apiPut } from '../api.js';
import { centavosParaReais, reaisParaCentavos } from '../utils/formatar.js';
import { validarLancamento } from '../utils/validar.js';

// Data de hoje no fuso local (toISOString usaria UTC e viraria o dia à noite).
const hoje = () => new Date().toLocaleDateString('sv-SE');

const vazio = () => ({
  tipo: 'despesa',
  valor: '',
  contaId: '',
  categoriaId: '',
  data: hoje(),
  descricao: '',
});

// Converte um lançamento da API nos campos do formulário
const dosCampos = (l) => ({
  tipo: l.tipo,
  valor: centavosParaReais(l.valor).replace('.', ','),
  contaId: l.contaId,
  categoriaId: l.categoriaId,
  data: l.data,
  descricao: l.descricao ?? '',
});

// Serve para cadastrar (edicao = null) e para editar (edicao = lançamento).
export default function FormLancamento({
  usuarioId,
  contas,
  categorias,
  edicao,
  onSalvo,
  onCancelar,
}) {
  const [campos, setCampos] = useState(() => (edicao ? dosCampos(edicao) : vazio()));
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [enviando, setEnviando] = useState(false);

  const mudar = (nome) => (e) => {
    setCampos((atual) => ({ ...atual, [nome]: e.target.value }));
    setSucesso('');
  };

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');

    // 1) Valida no front. Se falhar, a API nem é chamada (RF06).
    let dados;
    try {
      dados = validarLancamento({
        ...campos,
        valor: reaisParaCentavos(campos.valor),
      });
    } catch (e2) {
      setErro(e2.message);
      return;
    }

    // 2) Envia pelo helper: PUT se está editando, POST se é novo (RF02, RF03, RF07)
    setEnviando(true);
    try {
      const salvo = edicao
        ? await apiPut(`/lancamentos/${edicao._id}`, dados)
        : await apiPost('/lancamentos', { usuarioId, ...dados });

      onSalvo(salvo);

      if (!edicao) {
        setCampos(vazio());
        setSucesso('Lançamento cadastrado.');
      }
    } catch (e2) {
      setErro(e2.message); // mensagem da API (ex.: 422)
    } finally {
      setEnviando(false);
    }
  }

  if (contas.length === 0 || categorias.length === 0) {
    return (
      <p className="estado">
        Para cadastrar lançamentos, este usuário precisa de pelo menos uma conta e uma categoria
        (crie pelo Postman).
      </p>
    );
  }

  return (
    <form className="form" onSubmit={enviar} noValidate>
      <h2 className="form__titulo">{edicao ? 'Editar lançamento' : 'Novo lançamento'}</h2>

      <div className="form__linha">
        <label>
          <span>Tipo</span>
          <select value={campos.tipo} onChange={mudar('tipo')}>
            <option value="despesa">Despesa</option>
            <option value="receita">Receita</option>
          </select>
        </label>

        <label>
          <span>Valor (R$)</span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={campos.valor}
            onChange={mudar('valor')}
          />
        </label>

        <label>
          <span>Data</span>
          <input type="date" value={campos.data} onChange={mudar('data')} />
        </label>
      </div>

      <div className="form__linha">
        <label>
          <span>Conta</span>
          <select value={campos.contaId} onChange={mudar('contaId')}>
            <option value="">Escolha…</option>
            {contas.map((c) => (
              <option key={c._id} value={c._id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Categoria</span>
          <select value={campos.categoriaId} onChange={mudar('categoriaId')}>
            <option value="">Escolha…</option>
            {categorias.map((c) => (
              <option key={c._id} value={c._id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        <span>Descrição (opcional)</span>
        <input
          type="text"
          placeholder="Ex.: Mercado da semana"
          value={campos.descricao}
          onChange={mudar('descricao')}
        />
      </label>

      {erro && (
        <p className="form__erro" role="alert">
          {erro}
        </p>
      )}
      {sucesso && (
        <p className="form__sucesso" role="status">
          {sucesso}
        </p>
      )}

      <div className="form__botoes">
        <button type="submit" disabled={enviando}>
          {enviando ? 'Salvando…' : edicao ? 'Salvar alterações' : 'Cadastrar'}
        </button>
        {edicao && (
          <button type="button" className="botao--secundario" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}