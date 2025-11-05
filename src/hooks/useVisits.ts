import { useState, useEffect } from 'react';
import { database } from '../database';
import { Visit } from '../database/models';
import {
  VisitFormData,
  SyncStatus,
  EntityType,
  SyncOperation,
  VisitStatus,
} from '../types';
import SyncService from '../services/SyncService';
import LocationService from '../services/LocationService';
import { Q } from '@nozbe/watermelondb';

export const useVisits = () => {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadVisits();

    const subscription = database
      .get<Visit>('visits')
      .query()
      .observe()
      .subscribe((data) => {
        setVisits(data);
      });

    return () => subscription.unsubscribe();
  }, []);

  const loadVisits = async () => {
    try {
      setLoading(true);
      const visitsCollection = database.get<Visit>('visits');
      const data = await visitsCollection.query(Q.sortBy('created_at', Q.desc)).fetch();
      setVisits(data);
      setError(null);
    } catch (err) {
      console.error('Error loading visits:', err);
      setError('Failed to load visits');
    } finally {
      setLoading(false);
    }
  };

  const createVisit = async (data: VisitFormData): Promise<Visit | null> => {
    try {
      setLoading(true);
      let newVisit: Visit | null = null;

      await database.write(async () => {
        newVisit = await database.get<Visit>('visits').create((visit) => {
          visit.clientId = data.clientId;
          visit.scheduledDate = data.scheduledDate?.getTime();
          visit.visitType = data.visitType;
          visit.status = VisitStatus.PLANNED;
          visit.notes = data.notes;
          visit.syncStatus = SyncStatus.PENDING;
        });
      });

      if (newVisit) {
        await SyncService.addToSyncQueue(
          EntityType.VISIT,
          newVisit.id,
          SyncOperation.CREATE,
          {
            clientId: data.clientId,
            scheduledDate: data.scheduledDate?.getTime(),
            visitType: data.visitType,
            notes: data.notes,
          }
        );
      }

      setError(null);
      return newVisit;
    } catch (err) {
      console.error('Error creating visit:', err);
      setError('Failed to create visit');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const checkInVisit = async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      const visitsCollection = database.get<Visit>('visits');
      const visit = await visitsCollection.find(id);

      // Get current location
      const location = await LocationService.getCurrentLocation();

      await database.write(async () => {
        await visit.update((v) => {
          v.status = VisitStatus.IN_PROGRESS;
          v.checkInTime = Date.now();
          v.actualDate = Date.now();
          if (location) {
            v.latitude = location.latitude;
            v.longitude = location.longitude;
          }
          v.syncStatus = SyncStatus.PENDING;
        });
      });

      await SyncService.addToSyncQueue(EntityType.VISIT, id, SyncOperation.UPDATE, {
        id,
        serverId: visit.serverId,
        status: VisitStatus.IN_PROGRESS,
        checkInTime: Date.now(),
        actualDate: Date.now(),
        latitude: location?.latitude,
        longitude: location?.longitude,
      });

      setError(null);
      return true;
    } catch (err) {
      console.error('Error checking in visit:', err);
      setError('Failed to check in visit');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const checkOutVisit = async (id: string, outcome?: string): Promise<boolean> => {
    try {
      setLoading(true);
      const visitsCollection = database.get<Visit>('visits');
      const visit = await visitsCollection.find(id);

      await database.write(async () => {
        await visit.update((v) => {
          v.status = VisitStatus.COMPLETED;
          v.checkOutTime = Date.now();
          if (outcome) v.outcome = outcome;
          v.syncStatus = SyncStatus.PENDING;
        });
      });

      await SyncService.addToSyncQueue(EntityType.VISIT, id, SyncOperation.UPDATE, {
        id,
        serverId: visit.serverId,
        status: VisitStatus.COMPLETED,
        checkOutTime: Date.now(),
        outcome,
      });

      setError(null);
      return true;
    } catch (err) {
      console.error('Error checking out visit:', err);
      setError('Failed to check out visit');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateVisit = async (
    id: string,
    data: Partial<VisitFormData>
  ): Promise<boolean> => {
    try {
      setLoading(true);
      const visitsCollection = database.get<Visit>('visits');
      const visit = await visitsCollection.find(id);

      await database.write(async () => {
        await visit.update((v) => {
          if (data.scheduledDate !== undefined)
            v.scheduledDate = data.scheduledDate.getTime();
          if (data.visitType !== undefined) v.visitType = data.visitType;
          if (data.notes !== undefined) v.notes = data.notes;
          v.syncStatus = SyncStatus.PENDING;
        });
      });

      await SyncService.addToSyncQueue(EntityType.VISIT, id, SyncOperation.UPDATE, {
        id,
        serverId: visit.serverId,
        ...data,
        scheduledDate: data.scheduledDate?.getTime(),
      });

      setError(null);
      return true;
    } catch (err) {
      console.error('Error updating visit:', err);
      setError('Failed to update visit');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteVisit = async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      const visitsCollection = database.get<Visit>('visits');
      const visit = await visitsCollection.find(id);

      await database.write(async () => {
        await visit.markAsDeleted();
      });

      await SyncService.addToSyncQueue(EntityType.VISIT, id, SyncOperation.DELETE, {
        id,
        serverId: visit.serverId,
      });

      setError(null);
      return true;
    } catch (err) {
      console.error('Error deleting visit:', err);
      setError('Failed to delete visit');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getVisitsByClient = async (clientId: string): Promise<Visit[]> => {
    try {
      const visitsCollection = database.get<Visit>('visits');
      const results = await visitsCollection
        .query(Q.where('client_id', clientId), Q.sortBy('scheduled_date', Q.desc))
        .fetch();
      return results;
    } catch (err) {
      console.error('Error getting visits by client:', err);
      return [];
    }
  };

  return {
    visits,
    loading,
    error,
    loadVisits,
    createVisit,
    checkInVisit,
    checkOutVisit,
    updateVisit,
    deleteVisit,
    getVisitsByClient,
  };
};

export const useVisit = (id: string) => {
  const [visit, setVisit] = useState<Visit | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadVisit();

    const subscription = database
      .get<Visit>('visits')
      .findAndObserve(id)
      .subscribe((data) => {
        setVisit(data);
      });

    return () => subscription.unsubscribe();
  }, [id]);

  const loadVisit = async () => {
    try {
      setLoading(true);
      const visitsCollection = database.get<Visit>('visits');
      const data = await visitsCollection.find(id);
      setVisit(data);
      setError(null);
    } catch (err) {
      console.error('Error loading visit:', err);
      setError('Failed to load visit');
    } finally {
      setLoading(false);
    }
  };

  return { visit, loading, error, loadVisit };
};
