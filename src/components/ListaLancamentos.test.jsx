import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ListaLancamentos from './ListaLancamentos.jsx';

const contas = [{ _id: 'c1', nome: 'Carteira' }];
const categorias = [{ _id: 'k1', nome: 'Alimentação' }];

const lancamentos = [
  { _id: 'l1', contaId: 'c1', categoriaId: 'k1', tipo: 'despesa', valor: 5000, data: '2026-11-10', descricao: 'Mercado' },
  { _id: 'l2', contaId: 'c1', categoriaId: 'k1', tipo: 'receita', valor: 100000, data: '2026-11-05', descricao: 'Freela' },
];

// Props padrão; cada teste troca só o que importa.
function montar(props = {}) {
  return render(
    <ListaLancamentos
      lancamentos={lancamentos}
      total={lancamentos.length}
      busca=""
      contas={contas}
      categorias={categorias}
      carregando={false}
      erro=""
      onTentarNovamente={() => {}}
      {...props}
    />,
  );
}

describe('ListaLancamentos', () => {
  it('mostra "carregando" enquanto busca os dados', () => {
    montar({ carregando: true });
    expect(screen.getByRole('status')).toHaveTextContent('Carregando');
  });

  it('mostra a mensagem de erro e tenta de novo ao clicar no botão', () => {
    const onTentarNovamente = vi.fn();
    montar({ erro: 'Não foi possível conectar à API.', onTentarNovamente });

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível conectar à API.');

    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(onTentarNovamente).toHaveBeenCalledTimes(1);
  });

  it('mostra mensagem de vazio quando o usuário não tem lançamentos', () => {
    montar({ lancamentos: [], total: 0 });
    expect(screen.getByText(/Nenhum lançamento cadastrado/)).toBeInTheDocument();
  });

  it('mostra mensagem própria quando a busca não encontra nada', () => {
    montar({ lancamentos: [], total: 2, busca: 'zzz' });
    expect(screen.getByText(/Nenhum lançamento encontrado para/)).toHaveTextContent('zzz');
  });

  it('mostra um cartão para cada lançamento', () => {
    montar();
    expect(screen.getByText('Mercado')).toBeInTheDocument();
    expect(screen.getByText('Freela')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});