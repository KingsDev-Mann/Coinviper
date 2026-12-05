import { render, screen } from '@testing-library/react';
import App from './App';

test('renders landing page heading', () => {
  render(<App />);
  const heading = screen.getByText(/Invest smarter with CoinViper/i);
  expect(heading).toBeInTheDocument();
});
