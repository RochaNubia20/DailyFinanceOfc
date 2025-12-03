import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKUP_PREFIX = 'backup_';
const BACKUP_TIMESTAMP_KEY = 'lastBackupTime';

const storageService = {
  async getItem(key) {
    try {
      const json = await AsyncStorage.getItem(key);
      return json ? JSON.parse(json) : null;
    } catch (e) {
      console.warn('storageService.getItem error', e);
      return null;
    }
  },

  async setItem(key, value) {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('storageService.setItem error', e);
    }
  },

  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.warn('storageService.removeItem error', e);
    }
  },

  
  async createBackup() {
    try {
      const backupData = {
        transactions: await this.getItem('transactions'),
        goals: await this.getItem('goals'),
        categories: await this.getItem('categories'),
        theme: await this.getItem('theme'),
        timestamp: new Date().toISOString(),
      };

      const backupKey = `${BACKUP_PREFIX}${Date.now()}`;
      await this.setItem(backupKey, backupData);
      await this.setItem(BACKUP_TIMESTAMP_KEY, new Date().toISOString());

      return { success: true, backupKey, data: backupData };
    } catch (e) {
      console.error('createBackup error', e);
      return { success: false, error: e.message };
    }
  },

  
  async restoreBackup(backupKey) {
    try {
      const backup = await this.getItem(backupKey);
      if (!backup) {
        return { success: false, error: 'Backup não encontrado' };
      }

      
      if (backup.transactions) await this.setItem('transactions', backup.transactions);
      if (backup.goals) await this.setItem('goals', backup.goals);
      if (backup.categories) await this.setItem('categories', backup.categories);
      if (backup.theme) await this.setItem('theme', backup.theme);

      return { success: true, data: backup };
    } catch (e) {
      console.error('restoreBackup error', e);
      return { success: false, error: e.message };
    }
  },

  
  async listBackups() {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const backupKeys = allKeys.filter((k) => k.startsWith(BACKUP_PREFIX));

      const backups = [];
      for (const key of backupKeys) {
        const backup = await this.getItem(key);
        if (backup) {
          backups.push({
            key,
            timestamp: backup.timestamp,
            size: JSON.stringify(backup).length,
          });
        }
      }

      return backups.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    } catch (e) {
      console.error('listBackups error', e);
      return [];
    }
  },

  
  async deleteBackup(backupKey) {
    try {
      await this.removeItem(backupKey);
      return { success: true };
    } catch (e) {
      console.error('deleteBackup error', e);
      return { success: false, error: e.message };
    }
  },

  
  async exportAsJSON() {
    try {
      const data = {
        transactions: await this.getItem('transactions'),
        goals: await this.getItem('goals'),
        categories: await this.getItem('categories'),
        theme: await this.getItem('theme'),
        exportedAt: new Date().toISOString(),
      };
      return { success: true, data: JSON.stringify(data) };
    } catch (e) {
      console.error('exportAsJSON error', e);
      return { success: false, error: e.message };
    }
  },

  
  async importFromJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString);

      if (data.transactions) await this.setItem('transactions', data.transactions);
      if (data.goals) await this.setItem('goals', data.goals);
      if (data.categories) await this.setItem('categories', data.categories);
      if (data.theme) await this.setItem('theme', data.theme);

      return { success: true };
    } catch (e) {
      console.error('importFromJSON error', e);
      return { success: false, error: e.message };
    }
  },

  
  async clearAllData() {
    try {
      const keys = ['transactions', 'goals', 'categories', 'theme'];
      await Promise.all(keys.map((k) => this.removeItem(k)));
      return { success: true };
    } catch (e) {
      console.error('clearAllData error', e);
      return { success: false, error: e.message };
    }
  },
};

export default storageService;
