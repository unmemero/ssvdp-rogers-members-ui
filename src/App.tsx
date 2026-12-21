import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CalendarPage } from './pages/CalendarPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { HomePage } from './pages/HomePage';
import { MeetingMinutesPage } from './pages/MeetingMinutesPage';
import { SchedulePage } from './pages/SchedulePage';
import { SpecialEventsPage } from './pages/SpecialEventsPage';
import { TrainingsPage } from './pages/TrainingsPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/special-events" element={<SpecialEventsPage />} />
        <Route path="/meeting-minutes" element={<MeetingMinutesPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/trainings" element={<TrainingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
