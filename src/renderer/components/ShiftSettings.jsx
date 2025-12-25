import React from 'react';

const ShiftSettings = ({ settings, onSettingsChange, onGenerateSchedule }) => {
  const handleInputChange = (field, value) => {
    onSettingsChange({
      ...settings,
      [field]: value
    });
  };

  const handleLongBreakChange = (index, value) => {
    const newLongBreakAfter = [...settings.longBreakAfter];
    newLongBreakAfter[index] = parseInt(value) || 0;
    onSettingsChange({
      ...settings,
      longBreakAfter: newLongBreakAfter.filter(val => val > 0)
    });
  };

  const addLongBreakSlot = () => {
    onSettingsChange({
      ...settings,
      longBreakAfter: [...settings.longBreakAfter, 0]
    });
  };

  const removeLongBreakSlot = (index) => {
    const newLongBreakAfter = settings.longBreakAfter.filter((_, i) => i !== index);
    onSettingsChange({
      ...settings,
      longBreakAfter: newLongBreakAfter
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Bell Schedule Settings</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {/* Morning Shift */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">Morning Shift</h3>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Start Time
            </label>
            <input
              type="time"
              value={settings.morningStart}
              onChange={(e) => handleInputChange('morningStart', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Afternoon Shift */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">Afternoon Shift</h3>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Start Time
            </label>
            <input
              type="time"
              value={settings.afternoonStart}
              onChange={(e) => handleInputChange('afternoonStart', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Lessons Configuration */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">Lessons</h3>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Lessons per Shift
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={settings.lessonsPerShift}
              onChange={(e) => handleInputChange('lessonsPerShift', parseInt(e.target.value) || 1)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Durations */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">Durations (minutes)</h3>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Lesson Duration
            </label>
            <input
              type="number"
              min="1"
              value={settings.lessonDuration}
              onChange={(e) => handleInputChange('lessonDuration', parseInt(e.target.value) || 45)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Short Break
            </label>
            <input
              type="number"
              min="1"
              value={settings.shortBreak}
              onChange={(e) => handleInputChange('shortBreak', parseInt(e.target.value) || 5)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Long Break
            </label>
            <input
              type="number"
              min="1"
              value={settings.longBreak}
              onChange={(e) => handleInputChange('longBreak', parseInt(e.target.value) || 10)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Long Break Configuration */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-700">Long Breaks After Lessons</h3>
            <button
              onClick={addLongBreakSlot}
              className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              Add Slot
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {settings.longBreakAfter.map((lesson, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="number"
                  min="1"
                  max={settings.lessonsPerShift}
                  value={lesson || ''}
                  onChange={(e) => handleLongBreakChange(index, e.target.value)}
                  placeholder="Lesson #"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={() => removeLongBreakSlot(index)}
                  className="px-2 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500">
            Specify after which lessons long breaks should occur (e.g., 2, 4 for breaks after 2nd and 4th lessons)
          </p>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={onGenerateSchedule}
          className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Generate Schedule
        </button>
      </div>
    </div>
  );
};

export default ShiftSettings;