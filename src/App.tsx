import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';

// Pages
import { HomePage } from '@/pages/HomePage';
import { AnimePage } from '@/pages/AnimePage';
import { SearchPage } from '@/pages/SearchPage';
import { MyListPage } from '@/pages/MyListPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { ProfilePage } from '@/pages/ProfilePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* AppShell provides the layout for all routes inside it */}
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/anime/:id" element={<AnimePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/list" element={<MyListPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
