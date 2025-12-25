import React, { useState, useEffect, useCallback, useRef } from 'react';
import dayjs from 'dayjs';
import ShiftSettings from './components/ShiftSettings';
import ScheduleTable from './components/ScheduleTable';
import SoundManager from './components/SoundManager';
import { calculateSchedule, getCurrentBellEvent } from './utils/calculateSchedule';
import { useBellSound } from './hooks/useBellSound';

function App() {
  const defaultSettings = {
    morningStart: '08:00',
    afternoonStart: '13:00',
    lessonsPerShift: 6,
    lessonDuration: 45,
    shortBreak: 5,
    longBreak: 10,
    longBreakAfter: [2, 4]
  };

  const [settings, setSettings] = useState(defaultSettings);
  const [schedule, setSchedule] = useState([]);
  const [currentBell, setCurrentBell] = useState(null);
  const [isAutoMode, setIsAutoMode] = useState(true);
  const [autoStart, setAutoStart] = useState(false);
  const [soundFile, setSoundFile] = useState('bell_start.mp3');
  const [soundsList, setSoundsList] = useState(['bell_start.mp3']);
  const [lastRungBell, setLastRungBell] = useState(null);
  
  // Bell sound hook
  const { playSound, stopSound, isPlaying } = useBellSound(soundFile);

  // Ovoz fayllarini yuklash
  useEffect(() => {
    const loadSounds = async () => {
      try {
        if (window.electronAPI) {
          const sounds = await window.electronAPI.getSoundsList();
          const savedSound = await window.electronAPI.getSoundPreference();
          
          if (sounds && sounds.length > 0) {
            setSoundsList(sounds);
          }
          if (savedSound) {
            setSoundFile(savedSound);
          }
        }
      } catch (error) {
        console.error('Error loading sounds:', error);
      }
    };
    
    loadSounds();
  }, []);

  // Jadvalni generatsiya qilish
  const handleGenerateSchedule = useCallback(async () => {
    const newSchedule = calculateSchedule(settings);
    setSchedule(newSchedule);
    
    try {
      if (window.electronAPI) {
        await window.electronAPI.saveSchedule(newSchedule);
        await window.electronAPI.saveSettings(settings);
      }
    } catch (error) {
      console.error('Error saving schedule:', error);
    }
  }, [settings]);

  // Auto-mode da qo'ng'iroq qilish
  useEffect(() => {
    let interval;
    
    if (schedule.length > 0 && isAutoMode) {
      interval = setInterval(() => {
        const now = dayjs();
        const currentTime = now.format('HH:mm');
        
        // Jadvaldan hozirgi vaqtga mos keladigan qo'ng'iroqni topish
        const upcomingEvent = schedule.find(event => {
          const eventTime = dayjs(`2000-01-01 ${event.time}`);
          const currentTimeObj = dayjs(`2000-01-01 ${currentTime}`);
          const diff = Math.abs(eventTime.diff(currentTimeObj, 'second'));
          
          // 30 soniya ichida bo'lsa
          return diff <= 30 && event.id !== lastRungBell;
        });
        
        if (upcomingEvent) {
          // Notification ko'rsatish
          if (window.electronAPI) {
            window.electronAPI.showNotification(
              'SmartBell',
              `${upcomingEvent.type} - ${upcomingEvent.time}`
            );
          }
          
          // Ovozni ijro etish
          playSound();
          setCurrentBell(upcomingEvent);
          setLastRungBell(upcomingEvent.id);
          
          // 10 soniyadan keyin tozalash
          setTimeout(() => {
            setCurrentBell(null);
          }, 10000);
        }
      }, 1000); // Har sekund tekshiradi
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [schedule, isAutoMode, playSound, lastRungBell]);

  // Komponent yuklanganda avtomatik jadval yaratish
  useEffect(() => {
    handleGenerateSchedule();
  }, []);

  // Test bell sound
  const handleTestBell = useCallback(() => {
    playSound();
    
    // Test notification
    if (window.electronAPI) {
      window.electronAPI.showNotification(
        'SmartBell',
        'Test bell sound'
      );
    }
  }, [playSound]);

  // Ovozni o'zgartirish
  const handleSoundChange = useCallback(async (newSoundFile) => {
    setSoundFile(newSoundFile);
    try {
      if (window.electronAPI) {
        await window.electronAPI.saveSoundPreference(newSoundFile);
      }
    } catch (error) {
      console.error('Error saving sound preference:', error);
    }
  }, []);

  // Yangi ovoz yuklash
  const handleSoundUpload = useCallback(async (file) => {
    try {
      if (window.electronAPI) {
        const reader = new FileReader();
        
        reader.onload = async (e) => {
          const fileData = {
            name: file.name,
            data: e.target.result
          };
          
          const newFileName = await window.electronAPI.uploadSound(fileData);
          
          // Yangi ovoz ro'yxatini yangilash
          const sounds = await window.electronAPI.getSoundsList();
          setSoundsList(sounds);
          setSoundFile(newFileName);
        };
        
        reader.readAsDataURL(file);
      }
    } catch (error) {
      console.error('Error uploading sound:', error);
      alert('Failed to upload sound file. Please try again.');
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-lg">SB</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">SmartBell</h1>
                <p className="text-sm text-gray-500">Desktop Edition</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Status indicator */}
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                isPlaying 
                  ? 'bg-red-100 text-red-800' 
                  : isAutoMode 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
              }`}>
                {isPlaying ? '🔊 Playing' : isAutoMode ? '✅ Auto Mode' : '⏸️ Manual'}
              </div>
              
              {/* Auto-start toggle */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Auto-start:</span>
                <button
                  onClick={() => {
                    const newValue = !autoStart;
                    setAutoStart(newValue);
                    if (window.electronAPI) {
                      window.electronAPI.setAutoStart(newValue);
                    }
                  }}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    autoStart ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      autoStart ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              {/* Auto-mode toggle */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Auto Bell:</span>
                <button
                  onClick={() => setIsAutoMode(!isAutoMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isAutoMode ? 'bg-blue-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isAutoMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Settings Section */}
        <ShiftSettings
          settings={settings}
          onSettingsChange={setSettings}
          onGenerateSchedule={handleGenerateSchedule}
        />

        {/* Sound Manager Section */}
        <SoundManager
          soundsList={soundsList}
          currentSound={soundFile}
          onSoundChange={handleSoundChange}
          onSoundUpload={handleSoundUpload}
          onTestSound={handleTestBell}
        />

        {/* Schedule Section */}
        <ScheduleTable
          schedule={schedule}
          currentBell={currentBell}
          onBellTest={handleTestBell}
        />

        {/* Status Panel */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-4">🔔 Current Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-blue-700">Auto Mode:</span>
                <span className={`px-2 py-1 text-xs font-medium rounded ${
                  isAutoMode ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {isAutoMode ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-blue-700">Current Sound:</span>
                <span className="font-medium text-blue-600">{soundFile}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-blue-700">Schedule Items:</span>
                <span className="font-medium text-blue-600">{schedule.length}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-yellow-800 mb-4">📅 Next Bell</h3>
            {currentBell ? (
              <div className="space-y-3">
                <div className="bg-yellow-100 p-3 rounded-lg">
                  <div className="text-yellow-800 font-medium">{currentBell.type}</div>
                  <div className="text-2xl font-bold text-yellow-900">{currentBell.time}</div>
                  <div className="text-sm text-yellow-700">{currentBell.shift} Shift</div>
                </div>
                <div className="flex items-center">
                  <div className="flex h-2 w-2 relative">
                    <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></div>
                    <div className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></div>
                  </div>
                  <div className="ml-2 text-sm text-red-600 font-medium">Ringing now</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <div className="text-yellow-600">No upcoming bells</div>
                <div className="text-sm text-yellow-500 mt-1">Next bell will ring automatically</div>
              </div>
            )}
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-green-800 mb-4">⚡ Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={handleTestBell}
                className="w-full px-4 py-3 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center"
              >
                <span className="mr-2">🔔</span>
                Test Bell Sound
              </button>
              
              <button
                onClick={handleGenerateSchedule}
                className="w-full px-4 py-3 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center"
              >
                <span className="mr-2">🔄</span>
                Regenerate Schedule
              </button>
              
              <div className="text-center text-sm text-green-600 mt-4">
                {autoStart ? '✅ Auto-start enabled' : '⏸️ Auto-start disabled'}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500">
                SmartBell Desktop v1.0.0
              </p>
              <p className="text-sm text-gray-400">
                Automatic School Bell Scheduling System
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleTestBell}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center"
              >
                <span className="mr-2">🔊</span>
                Test Sound
              </button>
              <button
                onClick={() => setIsAutoMode(!isAutoMode)}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center ${
                  isAutoMode 
                    ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="mr-2">{isAutoMode ? '✅' : '⏸️'}</span>
                {isAutoMode ? 'Auto ON' : 'Auto OFF'}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;