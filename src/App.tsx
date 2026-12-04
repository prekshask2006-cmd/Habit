import React, { useState } from 'react';
import { HabitForm } from './components/HabitForm';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ToastStack } from './components/Toast';
import { HabitProvider, useHabits } from './context/HabitContext';
import { Analytics } from './pages/Analytics';
import { Calendar } from './pages/Calendar';
import { Dashboard } from './pages/Dashboard';
import { MyHabits } from './pages/MyHabits';
import { Settings } from './pages/Settings';
import { Habit, PageView } from './types/habit';

const HabitFlowShell: React.FC = () => {
  const { addHabit, updateHabit } = useHabits();
  const [activePage, setActivePage] = useState<PageView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const openAddModal = () => {
    setEditingHabit(null);
    setModalOpen(true);
  };

  const openEditModal = (habit: Habit) => {
    setEditingHabit(habit);
    setModalOpen(true);
  };

  const handleSaveHabit = (
    data: Omit<Habit, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      updateHabit(existingId, data);
    } else {
      addHabit(data);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-on-background">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActivePage}
        />

        {activePage === 'dashboard' && (
          <Dashboard
            onOpenAddModal={openAddModal}
            onNavigate={setActivePage}
          />
        )}
        {activePage === 'my-habits' && (
          <MyHabits
            onOpenAddModal={openAddModal}
            onOpenEditModal={openEditModal}
          />
        )}
        {activePage === 'analytics' && <Analytics />}
        {activePage === 'calendar' && <Calendar />}
        {activePage === 'settings' && <Settings />}
      </div>

      <HabitForm
        isOpen={modalOpen}
        editingHabit={editingHabit}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveHabit}
      />

      <ToastStack />
    </div>
  );
};

export default function App() {
  return (
    <HabitProvider>
      <HabitFlowShell />
    </HabitProvider>
  );
}
