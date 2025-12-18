// JSON file-based database - no PostgreSQL needed
import * as jsonStorage from './json-storage';

// Initialize data directory on import
jsonStorage.readIndividuals().catch(() => {});

// Export a db-like interface for compatibility
export const db = {
  individuals: {
    async findMany(filter?: { company?: string; leaveStatus?: string }) {
      const all = await jsonStorage.readIndividuals();
      if (!filter) return all;
      return all.filter((ind) => {
        if (filter.company && ind.company !== filter.company) return false;
        if (filter.leaveStatus && ind.leaveStatus !== filter.leaveStatus) return false;
        return true;
      });
    },
    async findById(id: string) {
      const all = await jsonStorage.readIndividuals();
      return all.find((ind) => ind.id === id) || null;
    },
    async create(data: Omit<jsonStorage.Individual, 'id' | 'createdAt' | 'updatedAt'>) {
      const all = await jsonStorage.readIndividuals();
      const newIndividual: jsonStorage.Individual = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      all.push(newIndividual);
      await jsonStorage.writeIndividuals(all);
      return newIndividual;
    },
    async update(id: string, data: Partial<jsonStorage.Individual>) {
      const all = await jsonStorage.readIndividuals();
      const index = all.findIndex((ind) => ind.id === id);
      if (index === -1) return null;
      all[index] = {
        ...all[index],
        ...data,
        updatedAt: new Date().toISOString(),
      };
      await jsonStorage.writeIndividuals(all);
      return all[index];
    },
    async delete(id: string) {
      const all = await jsonStorage.readIndividuals();
      const filtered = all.filter((ind) => ind.id !== id);
      await jsonStorage.writeIndividuals(filtered);
      return true;
    },
  },
  leaveExtensions: {
    async findMany(individualId?: string) {
      const all = await jsonStorage.readLeaveExtensions();
      if (!individualId) return all;
      return all.filter((ext) => ext.individualId === individualId);
    },
    async create(data: Omit<jsonStorage.LeaveExtension, 'id' | 'createdAt'>) {
      const all = await jsonStorage.readLeaveExtensions();
      const newExtension: jsonStorage.LeaveExtension = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      all.push(newExtension);
      await jsonStorage.writeLeaveExtensions(all);
      return newExtension;
    },
  },
  settings: {
    async findMany() {
      return await jsonStorage.readSettings();
    },
    async findByKey(key: string) {
      const all = await jsonStorage.readSettings();
      return all.find((s) => s.key === key) || null;
    },
    async upsert(key: string, value: string) {
      const all = await jsonStorage.readSettings();
      const index = all.findIndex((s) => s.key === key);
      if (index === -1) {
        all.push({
          id: crypto.randomUUID(),
          key,
          value,
          updatedAt: new Date().toISOString(),
        });
      } else {
        all[index] = {
          ...all[index],
          value,
          updatedAt: new Date().toISOString(),
        };
      }
      await jsonStorage.writeSettings(all);
      return all[index] || all[all.length - 1];
    },
  },
};

// For compatibility with existing code that uses drizzle-style queries
export const individuals = {
  select: (fields?: any) => ({
    from: () => ({
      where: (condition?: any) => ({
        orderBy: (order?: any) => ({
          limit: async (limit?: number) => {
            // If no condition, return all (for db.select().from(individuals))
            if (!condition) {
              let all = await jsonStorage.readIndividuals();
              
              // Apply ordering
              if (order) {
                const [field, direction] = Array.isArray(order) ? order : [order, 'desc'];
                const fieldName = typeof field === 'string' ? field.split('.')[1] || field : (field as any).split?.('.')[1] || field;
                all.sort((a, b) => {
                  const aVal = (a as any)[fieldName];
                  const bVal = (b as any)[fieldName];
                  const dir = direction === 'desc' || (direction as any)?.direction === 'desc' ? -1 : 1;
                  return dir * (aVal > bVal ? 1 : aVal < bVal ? -1 : 0);
                });
              }
              
              // Apply limit
              if (limit) {
                all = all.slice(0, limit);
              }
              
              return all;
            }
            let all = await jsonStorage.readIndividuals();
            
            // Apply where conditions
            if (condition) {
              if (condition.id) {
                all = all.filter((ind) => ind.id === condition.id);
              }
              if (condition.company) {
                all = all.filter((ind) => ind.company === condition.company);
              }
              if (condition.leaveStatus) {
                all = all.filter((ind) => ind.leaveStatus === condition.leaveStatus);
              }
              // Handle and() conditions
              if (condition.type === 'and' && condition.conditions) {
                condition.conditions.forEach((cond: any) => {
                  if (cond.field && cond.value) {
                    const fieldName = cond.field.split('.')[1] || cond.field;
                    all = all.filter((ind: any) => {
                      if (cond.operator === 'eq') return ind[fieldName] === cond.value;
                      if (cond.operator === 'gte') return ind[fieldName] >= cond.value;
                      return true;
                    });
                  }
                });
              }
            }
            
            // Apply ordering
            if (order) {
              const [field, direction] = Array.isArray(order) ? order : [order, 'desc'];
              const fieldName = typeof field === 'string' ? field.split('.')[1] || field : (field as any).split?.('.')[1] || field;
              all.sort((a, b) => {
                const aVal = (a as any)[fieldName];
                const bVal = (b as any)[fieldName];
                const dir = direction === 'desc' || (direction as any)?.direction === 'desc' ? -1 : 1;
                return dir * (aVal > bVal ? 1 : aVal < bVal ? -1 : 0);
              });
            }
            
            // Apply limit
            if (limit) {
              all = all.slice(0, limit);
            }
            
            // If specific fields were selected, map them
            if (fields && typeof fields === 'object') {
              return all.map((ind) => {
                const result: any = {};
                Object.keys(fields).forEach((key) => {
                  result[key] = (ind as any)[fields[key]?.split?.('.')[1] || key];
                });
                return result;
              });
            }
            
            return all;
          },
        }),
      }),
    }),
  }),
  update: () => ({
    set: (updates: any) => ({
      where: (condition: any) => ({
        returning: async () => {
          const all = await jsonStorage.readIndividuals();
          let index = -1;
          if (condition.id) {
            index = all.findIndex((ind) => ind.id === condition.id);
          } else if (condition.field && condition.value) {
            const fieldName = condition.field.split('.')[1] || condition.field;
            index = all.findIndex((ind: any) => ind[fieldName] === condition.value);
          }
          if (index === -1) return [];
          all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
          await jsonStorage.writeIndividuals(all);
          return [all[index]];
        },
      }),
    }),
  }),
  insert: (data: any) => ({
    values: (values: any) => ({
      returning: async () => {
        const all = await jsonStorage.readIndividuals();
        const newInd: jsonStorage.Individual = {
          ...values,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        all.push(newInd);
        await jsonStorage.writeIndividuals(all);
        return [newInd];
      },
    }),
  }),
  delete: () => ({
    where: async (condition: any) => {
      const all = await jsonStorage.readIndividuals();
      let filtered = all;
      if (condition.id) {
        filtered = all.filter((ind) => ind.id !== condition.id);
      } else if (condition.field && condition.value) {
        const fieldName = condition.field.split('.')[1] || condition.field;
        filtered = all.filter((ind: any) => ind[fieldName] !== condition.value);
      }
      await jsonStorage.writeIndividuals(filtered);
    },
  }),
};

export const leaveExtensions = {
  insert: (data: any) => ({
    values: async (values: any) => {
      const all = await jsonStorage.readLeaveExtensions();
      const newExt: jsonStorage.LeaveExtension = {
        ...values,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      all.push(newExt);
      await jsonStorage.writeLeaveExtensions(all);
      return [newExt];
    },
  }),
};

export const systemSettings = {
  select: () => ({
    from: () => ({
      where: (condition?: any) => ({
        orderBy: async () => {
          let all = await jsonStorage.readSettings();
          if (condition && condition.key) {
            all = all.filter((s) => s.key === condition.key);
          }
          return all;
        },
      }),
    }),
  }),
  update: (data: any) => ({
    set: (updates: any) => ({
      where: (condition: any) => ({
        returning: async () => {
          const all = await jsonStorage.readSettings();
          const index = all.findIndex((s) => s.key === condition.key);
          if (index === -1) return [];
          all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
          await jsonStorage.writeSettings(all);
          return [all[index]];
        },
      }),
    }),
  }),
  insert: (data: any) => ({
    values: (values: any) => ({
      returning: async () => {
        const all = await jsonStorage.readSettings();
        const newSetting: jsonStorage.SystemSetting = {
          ...values,
          id: crypto.randomUUID(),
          updatedAt: new Date().toISOString(),
        };
        all.push(newSetting);
        await jsonStorage.writeSettings(all);
        return [newSetting];
      },
    }),
  }),
};

// Export drizzle-style query builders for compatibility
export const eq = (field: any, value: any) => ({ field, value, operator: 'eq' });
export const desc = (field: any) => ({ field, direction: 'desc' });
export const gte = (field: any, value: any) => ({ field, value, operator: 'gte' });
export const and = (...conditions: any[]) => ({ type: 'and', conditions });
