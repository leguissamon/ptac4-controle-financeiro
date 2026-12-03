import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import CartaoLancamento from './CartaoLancamento.jsx';

const despesa = {
  _id: 'a'.repeat(24),
  tipo: 'despesa',
  valor: 12550,
  data: '2026-11-10',
  descricao: 'Mercado',
};

const receita = { ...despesa, _id: 'b'.repeat(24), tipo: 'receita', valor: 150000, descricao: 'Salário' };

describe('CartaoLancamento', () => {
  it('mostra descrição, valor formatado, data, categoria e conta', () => {
    render(<CartaoLancamento lancamento={despesa} nomeConta="Carteira" nomeCategoria="Alimentação" />);

    expect(screen.getByText('Mercado')).toBeInTheDocument();
    expect(screen.getByText(/125,50/)).toBeInTheDocument();
    expect(screen.getByText(/10\/11\/2026/)).toBeInTheDocument();
    expect(screen.getByText(/Alimentação/)).toBeInTheDocument();
    expect(screen.getByText(/Carteira/)).toBeInTheDocument();
  });

  it('usa sinal de + para receita e - para despesa', () => {
    const { unmount } = render(
      <CartaoLancamento lancamento={receita} nomeConta="Carteira" nomeCategoria="Salário" />,
    );
    expect(screen.getByText(/\+ .*1\.500,00/)).toBeInTheDocument();
    unmount();

    render(<CartaoLancamento lancamento={despesa} nomeConta="Carteira" nomeCategoria="Alimentação" />);
    expect(screen.getByText(/- .*125,50/)).toBeInTheDocument();
  });

  it('avisa o pai ao clicar em Editar e Excluir', () => {
    const onEditar = vi.fn();
    const onExcluir = vi.fn();

    render(
      <CartaoLancamento
        lancamento={despesa}
        nomeConta="Carteira"
        nomeCategoria="Alimentação"
        onEditar={onEditar}
        onExcluir={onExcluir}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));

    expect(onEditar).toHaveBeenCalledWith(despesa);
    expect(onExcluir).toHaveBeenCalledWith(despesa);
  });

  it('não mostra botões quando não recebe as funções', () => {
    render(<CartaoLancamento lancamento={despesa} nomeConta="Carteira" nomeCategoria="Alimentação" />);

    expect(screen.queryByRole('button', { name: 'Editar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Excluir' })).not.toBeInTheDocument();
  });
});