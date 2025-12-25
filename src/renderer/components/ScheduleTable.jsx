import React from 'react';

const ScheduleTable = ({ schedule, currentBell, onBellTest }) => {
  if (!schedule || schedule.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center">
        <p className="text-gray-500 text-lg">No schedule generated yet. Configure settings and click "Generate Schedule".</p>
      </div>
    );
  }

  const groupedSchedule = schedule.reduce((acc, event) => {
    const shift = event.shift;
    if (!acc[shift]) {
      acc[shift] = [];
    }
    acc[shift].push(event);
    return acc;
  }, {});

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Bell Schedule</h2>
        <button
          onClick={onBellTest}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
        >
          Test Bell Sound
        </button>
      </div>

      {Object.entries(groupedSchedule).map(([shift, events]) => (
        <div key={shift} className="mb-8">
          <h3 className="text-xl font-semibold text-gray-700 mb-4 bg-gray-50 px-4 py-2 rounded-lg">
            {shift} Shift
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Type of Bell
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Time
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Lesson Number
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr
                    key={event.id}
                    className={`border-b hover:bg-gray-50 ${
                      currentBell && currentBell.id === event.id ? 'bg-blue-50' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          event.type.includes('Start')
                            ? 'bg-green-100 text-green-800'
                            : event.type.includes('End')
                            ? 'bg-red-100 text-red-800'
                            : event.type.includes('Break')
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {event.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-gray-700">
                      {event.time}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {event.lessonNumber}
                    </td>
                    <td className="px-4 py-3">
                      {currentBell && currentBell.id === event.id ? (
                        <span className="inline-flex items-center">
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                          </span>
                          <span className="ml-2 text-sm text-red-600 font-medium">
                            Ringing Now
                          </span>
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500">Scheduled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ScheduleTable;