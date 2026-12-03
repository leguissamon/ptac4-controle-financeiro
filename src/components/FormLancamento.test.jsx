import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FormLancamento from './FormLancamento.jsx';
import { apiPost } from '../api.js';

// Troca o api.js por um falso: nenhuma requisição de verdade é feita.
vi.mock('../api.js', () => ({
  apiPost: vi.fn(),
  apiPut: vi.fn(),
}));

const contas = [{ _id: 'c1', nome: 'Carteira' }];
const categorias = [{ _id: 'k1', nome: 'Alimentação' }];

function montar() {
  return render(
    <FormLancamento
      usuarioId="u1"
      contas={contas}
      categorias={categorias}
      edicao={null}
      onSalvo={() => {}}
      onCancelar={() => {}}
    />,
  );
}

describe('FormLancamento', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('mostra erro e não chama a API quando o formulário está vazio', () => {
    montar();

    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Escolha a conta.');
    expect(apiPost).not.toHaveBeenCalled();
  });

  it('mostra erro de valor e não chama a API quando o valor é zero', () => {
    montar();

    // Ordem dos selects: Tipo, Conta, Categoria
    const [, selectConta, selectCategoria] = screen.getAllByRole('combobox');
    fireEvent.change(selectConta, { target: { value: 'c1' } });
    fireEvent.change(selectCategoria, { target: { value: 'k1' } });
    fireEvent.change(screen.getByPlaceholderText('0,00'), { target: { value: '0' } });

    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Informe um valor maior que zero.');
    expect(apiPost).not.toHaveBeenCalled();
  });

  it('mostra "Salvar alterações" e "Cancelar" no modo de edição', () => {
    const lancamento = {
      _id: 'l1',
      contaId: 'c1',
      categoriaId: 'k1',
      tipo: 'despesa',
      valor: 2550,
      data: '2026-11-10',
      descricao: 'Mercado',
    };

    render(
      <FormLancamento
        usuarioId="u1"
        contas={contas}
        categorias={categorias}
        edicao={lancamento}
        onSalvo={() => {}}
        onCancelar={() => {}}
      />,
    );

    expect(screen.getByText('Editar lançamento')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('0,00')).toHaveValue('25,50');
    expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
  });
});