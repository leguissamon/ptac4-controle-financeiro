import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Busca from './Busca.jsx';

describe('Busca', () => {
  it('mostra o valor recebido e avisa o pai ao digitar', () => {
    const onChange = vi.fn();
    render(<Busca valor="mer" onChange={onChange} />);

    const campo = screen.getByLabelText('Buscar lançamento');
    expect(campo).toHaveValue('mer');

    fireEvent.change(campo, { target: { value: 'merc' } });
    expect(onChange).toHaveBeenCalledWith('merc');
  });
});