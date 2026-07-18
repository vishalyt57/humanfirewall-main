import { RouterProvider, useRouter } from './lib/router';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Analyzer from './pages/Analyzer';
import Results from './pages/Results';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Statistics from './pages/Statistics';
import Research from './pages/Research';
import ApiDocs from './pages/ApiDocs';
import About from './pages/About';
import Contact from './pages/Contact';
import Features from './pages/Features';

function Routes() {
  const { path } = useRouter();

  const page = (() => {
    if (path === '/' || path === '') return <Home />;
    if (path.startsWith('/features')) return <Features />;
    if (path.startsWith('/analyzer')) return <Analyzer />;
    if (path.startsWith('/results')) return <Results />;
    if (path.startsWith('/dashboard')) return <Dashboard />;
    if (path.startsWith('/history')) return <History />;
    if (path.startsWith('/statistics')) return <Statistics />;
    if (path.startsWith('/research')) return <Research />;
    if (path.startsWith('/api')) return <ApiDocs />;
    if (path.startsWith('/about')) return <About />;
    if (path.startsWith('/contact')) return <Contact />;
    return <Home />;
  })();

  return (
    <div className="min-h-screen">
      <div className="app-bg" />
      <div className="app-grid" />
      <Navbar />
      <main className="pt-16">{page}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <Routes />
    </RouterProvider>
  );
}
