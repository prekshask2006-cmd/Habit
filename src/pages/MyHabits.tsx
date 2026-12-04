import React, { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { HabitCard } from '../components/HabitCard';
import { HABIT_CATEGORIES } from '../components/HabitForm';
import { useHabits } from '../context/HabitContext';
import { Habit } from '../types/habit';

interface MyHabitsProps {
  onOpenAddModal: () => void;
  onOpenEditModal: (habit: Habit) => void;
}

type StatusFilter = 'all' | 'active' | 'completed';

export const MyHabits: React.FC<MyHabitsProps> = ({
  onOpenAddModal,
  onOpenEditModal,
}) => {
  const {
    state: { habits },
    todayIso,
    todayCompletedIds,
    toggleHabitForDate,
    deleteHabit,
    getHabitStats,
  } = useHabits();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);

  const counts = useMemo(() => {
    const completed = habits.filter((h) => todayCompletedIds.includes(h.id)).length;
    const active = habits.length - completed;
    return { all: habits.length, active, completed };
  }, [habits, todayCompletedIds]);

  const filteredHabits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return habits.filter((habit) => {
      const isDone = todayCompletedIds.includes(habit.id);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'completed' && isDone) ||
        (statusFilter === 'active' && !isDone);
      const matchesCategory =
        categoryFilter === 'all' || habit.category === categoryFilter;
      const matchesSearch =
        q === '' ||
        habit.name.toLowerCase().includes(q) ||
        habit.description.toLowerCase().includes(q);
      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [habits, todayCompletedIds, statusFilter, categoryFilter, searchQuery]);

  const resetFilters = () => {
    setStatusFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
  };

  return (
    <main className="flex-1 px-6 lg:px-8 py-6 lg:py-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            My Habits
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Organize, filter, and inspect streaks across all your routines.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg shadow-sm hover:bg-primary-container transition-colors duration-150 shrink-0 self-start sm:self-auto whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            add
          </span>
          <span>Add New Habit</span>
        </button>
      </section>

      {/* Filter & Search Bar */}
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm p-4 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Status Tabs */}
          <div
            className="inline-flex p-1 rounded-md bg-surface-container-low border border-outline-variant self-start"
            role="tablist"
            aria-label="Habit status filter"
          >
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-1.5 rounded-sm font-label text-label-lg transition-colors duration-150 whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-surface-container-lowest text-primary-ink shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              All ({counts.all})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'active'}
              onClick={() => setStatusFilter('active')}
              className={`px-4 py-1.5 rounded-sm font-label text-label-lg transition-colors duration-150 whitespace-nowrap ${
                statusFilter === 'active'
                  ? 'bg-surface-container-lowest text-primary-ink shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Active ({counts.active})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'completed'}
              onClick={() => setStatusFilter('completed')}
              className={`px-4 py-1.5 rounded-sm font-label text-label-lg transition-colors duration-150 whitespace-nowrap ${
                statusFilter === 'completed'
                  ? 'bg-surface-container-lowest text-primary-ink shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Completed ({counts.completed})
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex items-center w-full md:w-72">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-[18px] text-outline absolute left-3.5 pointer-events-none"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search habits..."
              aria-label="Search habits"
              className="w-full pl-10 pr-3.5 py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {['all', ...HABIT_CATEGORIES].map((cat) => {
            const isSelected = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-md font-label text-label-md transition-colors duration-150 whitespace-nowrap ${
                  isSelected
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-soft-lavender hover:text-primary-ink'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Habit Cards Grid or Empty State */}
      {filteredHabits.length === 0 ? (
        <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-12 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-soft-lavender text-primary-ink flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]">search_off</span>
          </div>
          <div className="flex flex-col gap-1 max-w-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {habits.length === 0 ? 'No habits created yet' : 'No matching habits'}
            </h2>
            <p className="text-body-md text-on-surface-variant">
              {habits.length === 0
                ? 'Add your first habit to start building daily momentum.'
                : 'Try adjusting your search query or clearing the category filter.'}
            </p>
          </div>
          {habits.length === 0 ? (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
            >
              Add New Habit
            </button>
          ) : (
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
            >
              Clear Filters
            </button>
          )}
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              isCompletedToday={todayCompletedIds.includes(habit.id)}
              stats={getHabitStats(habit)}
              onToggleToday={() => toggleHabitForDate(habit.id, todayIso)}
              onEdit={() => onOpenEditModal(habit)}
              onDelete={() => setHabitToDelete(habit)}
            />
          ))}
        </section>
      )}

      <ConfirmDialog
        isOpen={habitToDelete !== null}
        title="Delete Habit"
        description={
          habitToDelete
            ? `Are you sure you want to delete "${habitToDelete.name}"? All completion history and streak records for this habit will be permanently removed.`
            : ''
        }
        confirmLabel="Delete Habit"
        destructive
        onCancel={() => setHabitToDelete(null)}
        onConfirm={() => {
          if (habitToDelete) {
            deleteHabit(habitToDelete.id);
            setHabitToDelete(null);
          }
        }}
      />
    </main>
  );
};
