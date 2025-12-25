import { useRef, useCallback, useState } from 'react';

export const useBellSound = (soundFile = 'bell_start.mp3') => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Audio element yaratish
  const createAudioElement = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.remove();
    }
    
    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = 1.0;
    
    // Development vs Production uchun manba
    if (process.env.NODE_ENV === 'development') {
      audio.src = `/sounds/${soundFile}`;
    } else {
      // Electron uchun
      audio.src = `./sounds/${soundFile}`;
    }
    
    audio.onended = () => {
      setIsPlaying(false);
      audio.currentTime = 0;
    };
    
    audio.onerror = (e) => {
      console.error('Audio error:', e);
      setIsPlaying(false);
      // Fallback beep sound
      generateBeepSound();
    };
    
    audioRef.current = audio;
    document.body.appendChild(audio);
    
    return audio;
  }, [soundFile]);

  // Asosiy ovozni ijro etish
  const playSound = useCallback(async () => {
    try {
      setIsPlaying(true);
      
      // Electron API orqali
      if (window.electronAPI && window.electronAPI.playSoundNotification) {
        const result = await window.electronAPI.playSoundNotification(soundFile);
        if (result.success) {
          // Fayl manzilini to'g'ri formatlash
          const audio = new Audio();
          audio.src = `file:///${result.path.replace(/\\/g, '/')}`;
          audio.volume = 1.0;
          
          audio.onended = () => {
            setIsPlaying(false);
            audio.remove();
          };
          
          await audio.play();
          return;
        }
      }
      
      // Agar Electron API ishlamasa, lokal faylni ishlatish
      const audio = createAudioElement();
      await audio.play();
      
    } catch (error) {
      console.warn('Audio play failed:', error);
      setIsPlaying(false);
      
      // Fallback - beep sound
      generateBeepSound();
    }
  }, [soundFile, createAudioElement]);

  // Fallback beep sound generator
  const generateBeepSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.8);
      
      // Audio context-ni yopish
      setTimeout(() => {
        audioContext.close();
        setIsPlaying(false);
      }, 1000);
      
    } catch (error) {
      console.warn('Could not generate beep sound:', error);
      setIsPlaying(false);
    }
  }, []);

  const stopSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  }, []);

  const changeSound = useCallback((newSoundFile) => {
    stopSound();
    createAudioElement();
  }, [stopSound, createAudioElement]);

  return {
    playSound,
    stopSound,
    changeSound,
    isPlaying,
    generateBeepSound
  };
};