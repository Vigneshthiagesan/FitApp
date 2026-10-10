import React, { useState, useEffect } from 'react';
import { FoodLog, SplitType, UserProfile, WeightLog, WorkoutLog } from './types';
import {
  formatDate,
  loadStoredFoodLogs,
  loadStoredProfile,
  loadStoredWeightLogs,
  loadStoredWorkouts,
  resetAllDataToStarter,
  saveStoredFoodLogs,
  saveStoredProfile,
  saveStoredWeightLogs,
  saveStoredWorkouts,
} from './utils/starterData';
import { getNextSplit } from './utils/pplLibrary';
import { Header } from './components/Header';
import { Navigation, TabId } from './components/Navigation';
import { TodayTab } from './components/TodayTab';
import { TrainTab } from './components/TrainTab';
import { FoodTab } from './components/FoodTab';
import { ProgressTab } from './components/ProgressTab';
import { OnboardingModal } from './components/OnboardingModal';

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(loadStoredProfile);
  const [workouts, setWorkouts] = useState<WorkoutLog[]>(loadStoredWorkouts);
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>(loadStoredFoodLogs);
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>(loadStoredWeightLogs);

  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [showProfileModal, setShowProfileModal] = useState<boolean>(!profile.onboarded);

  // Sync state to LocalStorage
  useEffect(() => {
    saveStoredProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveStoredWorkouts(workouts);
  }, [workouts]);

  useEffect(() => {
    saveStoredFoodLogs(foodLogs);
  }, [foodLogs]);

  useEffect(() => {
    saveStoredWeightLogs(weightLogs);
  }, [weightLogs]);

  // Derived daily data
  const todayStr = formatDate(new Date());
  const todayFoodLogs = foodLogs.filter((f) => f.date === todayStr);

  const todayWorkout = workouts.find((w) => {
    try {
      return formatDate(new Date(w.date)) === todayStr;
    } catch {
      return false;
    }
  });

  const nextSplit: SplitType = getNextSplit(workouts[0]?.split);

  // Handlers
  const handleSaveProfile = (updated: UserProfile) => {
    setProfile(updated);
  };

  const handleAddFoodLog = (newLog: FoodLog) => {
    setFoodLogs((prev) => [newLog, ...prev]);
  };

  const handleDeleteFoodLog = (id: string) => {
    setFoodLogs((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSaveWorkout = (newWorkout: WorkoutLog) => {
    setWorkouts((prev) => [newWorkout, ...prev]);
    setActiveTab('today');
  };

  const handleAddWeightLog = (weightKg: number) => {
    const newLog: WeightLog = {
      id: `weight-${Date.now()}`,
      date: formatDate(new Date()),
      weightKg,
    };
    setWeightLogs((prev) => [...prev, newLog]);
    setProfile((prev) => ({ ...prev, weightKg }));
  };

  const handleResetData = () => {
    const refreshed = resetAllDataToStarter();
    setProfile(refreshed.profile);
    setWorkouts(refreshed.workouts);
    setFoodLogs(refreshed.foodLogs);
    setWeightLogs(refreshed.weightLogs);
    setActiveTab('today');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans antialiased selection:bg-teal-100 selection:text-teal-900">
      {/* Top Bar Header */}
      <Header
        profile={profile}
        onOpenProfile={() => setShowProfileModal(true)}
        onResetData={handleResetData}
      />

      {/* Mobile-First Centered Container */}
      <main className="flex-1 w-full max-w-[480px] mx-auto px-4 pt-4">
        {activeTab === 'today' && (
          <TodayTab
            profile={profile}
            todayFoodLogs={todayFoodLogs}
            todayWorkout={todayWorkout}
            nextSplit={nextSplit}
            onNavigateTab={setActiveTab}
            onDeleteFoodLog={handleDeleteFoodLog}
            onOpenSnapModal={() => setActiveTab('food')}
          />
        )}

        {activeTab === 'train' && (
          <TrainTab
            profile={profile}
            workoutHistory={workouts}
            onSaveWorkout={handleSaveWorkout}
          />
        )}

        {activeTab === 'food' && (
          <FoodTab
            todayLogs={todayFoodLogs}
            onAddFoodLog={handleAddFoodLog}
            onDeleteFoodLog={handleDeleteFoodLog}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressTab
            profile={profile}
            weightLogs={weightLogs}
            workoutHistory={workouts}
            foodLogs={foodLogs}
            onAddWeightLog={handleAddWeightLog}
          />
        )}
      </main>

      {/* Fixed Bottom Thumb-Zone Navigation */}
      <Navigation activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Onboarding & Metabolic Profile Calibration Modal */}
      <OnboardingModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        profile={profile}
        onSaveProfile={handleSaveProfile}
      />
    </div>
  );
}
