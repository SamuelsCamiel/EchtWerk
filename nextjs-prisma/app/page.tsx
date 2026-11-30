import { Frontend_Navbar } from './components/Frontend-Navbar';
import './globals.css';
import { opleidingen, labels,} from './components/Frontend.Navbar.Data';

export default function Home() {
  return (
      <main>
        <Frontend_Navbar
          opleidingen={opleidingen}
          labels={labels}
        />
      </main>
  );
}