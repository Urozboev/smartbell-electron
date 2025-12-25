import React, { useState, useRef } from 'react';

const SoundManager = ({ soundsList, currentSound, onSoundChange, onSoundUpload, onTestSound }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Fayl formatini tekshirish
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload only MP3, WAV, or OGG files');
      return;
    }

    // Fayl hajmini tekshirish (5MB dan oshmasin)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size should be less than 5MB');
      return;
    }

    setIsUploading(true);
    onSoundUpload(file);
    setIsUploading(false);
    
    // Inputni tozalash
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Sound Manager</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Available Sounds */}
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Available Sounds</h3>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
            {soundsList.map((sound) => (
              <div
                key={sound}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  currentSound === sound
                    ? 'bg-blue-50 border-blue-300'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-blue-600">🔔</span>
                  </div>
                  <span className="font-medium text-gray-700">{sound}</span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => onTestSound()}
                    className="px-3 py-1 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
                  >
                    Test
                  </button>
                  <button
                    onClick={() => onSoundChange(sound)}
                    disabled={currentSound === sound}
                    className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                      currentSound === sound
                        ? 'bg-blue-600 text-white cursor-default'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    {currentSound === sound ? 'Selected' : 'Select'}
                  </button>
                </div>
              </div>
            ))}
            
            {soundsList.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                No sounds available. Upload some bell sounds to get started.
              </div>
            )}
          </div>
        </div>

        {/* Upload Sound */}
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Upload New Sound</h3>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors">
            <div className="mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">🎵</span>
              </div>
              <p className="text-gray-600 mb-2">
                Upload custom bell sounds (MP3, WAV, OGG)
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Max file size: 5MB
              </p>
            </div>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
              className="hidden"
              id="sound-upload"
            />
            
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                isUploading
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isUploading ? 'Uploading...' : 'Choose Sound File'}
            </button>
            
            <p className="text-xs text-gray-500 mt-4">
              Uploaded sounds are saved in the app's data directory
            </p>
          </div>
          
          {/* Current Sound Info */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-700 mb-2">Current Sound</h4>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">{currentSound}</span>
              <button
                onClick={onTestSound}
                className="px-3 py-1 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
              >
                Test Current Sound
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SoundManager;