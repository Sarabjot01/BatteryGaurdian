import { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import { predictBatteryDrain, recommendOptimization } from '../../ml/models/battery_model';

const useBattery = () => {
  const [batteryData, setBatteryData] = useState({});
  const [mode, setMode] = useState('auto');

  useEffect(() => {
    const socket = io(process.env.REACT_APP_API_URL);
    
    socket.on('batteryUpdate', async (data) => {
      const prediction = await predictBatteryDrain([
        data.appUsage?.length || 0,
        data.screenTime || 0,
        data.brightness || 0,
        data.cpuUsage || 0,
        data.networkActivity || 0,
      ]);
      const recommendation = await recommendOptimization([
        data.appUsage?.length || 0,
        data.screenTime || 0,
        data.brightness || 0,
        data.cpuUsage || 0,
        data.networkActivity || 0,
      ]);
      setBatteryData({ ...data, ...prediction, recommendation });
    });

    const fetchBatteryData = async () => {
      try {
        const response = await axios.get('/api/battery', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const data = response.data[response.data.length - 1] || {};
        const prediction = await predictBatteryDrain([
          data.appUsage?.length || 0,
          data.screenTime || 0,
          data.brightness || 0,
          data.cpuUsage || 0,
          data.networkActivity || 0,
        ]);
        const recommendation = await recommendOptimization([
          data.appUsage?.length || 0,
          data.screenTime || 0,
          data.brightness || 0,
          data.cpuUsage || 0,
          data.networkActivity || 0,
        ]);
        setBatteryData({ ...data, ...prediction, recommendation });
      } catch (error) {
        console.error('Error fetching battery data:', error);
      }
    };
    fetchBatteryData();

    return () => socket.disconnect();
  }, []);

  return { batteryData, mode, setMode };
};

export default useBattery;