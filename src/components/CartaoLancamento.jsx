import { formatarValor, formatarData } from '../utils/formatar.js';

// Mostra um lançamento. Não chama a API: só avisa o pai pelos callbacks.
export default function CartaoLancamento({
  lancamento,
  nomeConta,
  nomeCategoria,
  onEditar,
  onExcluir,
}) {
  const { tipo, valor, data, descricao } = lancamento;
  const sinal = tipo === 'receita' ? '+' : '-';

  return (
    <article className={`cartao cartao--${tipo}`}>
      <div className="cartao__topo">
        <h3 className="cartao__titulo">{descricao || nomeCategoria}</h3>
        <strong className={`cartao__valor cartao__valor--${tipo}`}>
          {sinal} {formatarValor(valor)}
        </strong>
      </div>
      <p className="cartao__detalhes">
        {formatarData(data)} · {nomeCategoria} · {nomeConta}
      </p>

      {(onEditar || onExcluir) && (
        <div className="cartao__acoes">
          {onEditar && (
            <button type="button" className="botao--secundario" onClick={() => onEditar(lancamento)}>
              Editar
            </button>
          )}
          {onExcluir && (
            <button type="button" className="botao--perigo" onClick={() => onExcluir(lancamento)}>
              Excluir
            </button>
          )}
        </div>
      )}
    </article>
  );
}