import { contextBridge, ipcRenderer } from 'electron';
import { IPC, type ChannelCueApi } from '../shared/ipc.js';

const api: ChannelCueApi = {
  backend: {
    health: () => ipcRenderer.invoke(IPC.backendHealth),
  },
};

contextBridge.exposeInMainWorld('channelCue', api);
