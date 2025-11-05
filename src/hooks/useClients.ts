import { useState, useEffect } from 'react';
import { database } from '../database';
import { Client } from '../database/models';
import { ClientFormData, SyncStatus, EntityType, SyncOperation } from '../types';
import SyncService from '../services/SyncService';
import { Q } from '@nozbe/watermelondb';

export const useClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadClients();

    // Subscribe to database changes
    const subscription = database
      .get<Client>('clients')
      .query()
      .observe()
      .subscribe((data) => {
        setClients(data);
      });

    return () => subscription.unsubscribe();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      const clientsCollection = database.get<Client>('clients');
      const data = await clientsCollection.query().fetch();
      setClients(data);
      setError(null);
    } catch (err) {
      console.error('Error loading clients:', err);
      setError('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const createClient = async (data: ClientFormData): Promise<Client | null> => {
    try {
      setLoading(true);
      let newClient: Client | null = null;

      await database.write(async () => {
        newClient = await database.get<Client>('clients').create((client) => {
          client.name = data.name;
          client.email = data.email;
          client.phone = data.phone;
          client.address = data.address;
          client.notes = data.notes;
          client.syncStatus = SyncStatus.PENDING;
        });
      });

      if (newClient) {
        // Add to sync queue
        await SyncService.addToSyncQueue(
          EntityType.CLIENT,
          newClient.id,
          SyncOperation.CREATE,
          {
            name: data.name,
            email: data.email,
            phone: data.phone,
            address: data.address,
            notes: data.notes,
          }
        );
      }

      setError(null);
      return newClient;
    } catch (err) {
      console.error('Error creating client:', err);
      setError('Failed to create client');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updateClient = async (
    id: string,
    data: Partial<ClientFormData>
  ): Promise<boolean> => {
    try {
      setLoading(true);
      const clientsCollection = database.get<Client>('clients');
      const client = await clientsCollection.find(id);

      await database.write(async () => {
        await client.update((c) => {
          if (data.name !== undefined) c.name = data.name;
          if (data.email !== undefined) c.email = data.email;
          if (data.phone !== undefined) c.phone = data.phone;
          if (data.address !== undefined) c.address = data.address;
          if (data.notes !== undefined) c.notes = data.notes;
          c.syncStatus = SyncStatus.PENDING;
        });
      });

      // Add to sync queue
      await SyncService.addToSyncQueue(
        EntityType.CLIENT,
        id,
        SyncOperation.UPDATE,
        {
          id,
          serverId: client.serverId,
          ...data,
        }
      );

      setError(null);
      return true;
    } catch (err) {
      console.error('Error updating client:', err);
      setError('Failed to update client');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteClient = async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      const clientsCollection = database.get<Client>('clients');
      const client = await clientsCollection.find(id);

      await database.write(async () => {
        await client.markAsDeleted();
      });

      // Add to sync queue
      await SyncService.addToSyncQueue(EntityType.CLIENT, id, SyncOperation.DELETE, {
        id,
        serverId: client.serverId,
      });

      setError(null);
      return true;
    } catch (err) {
      console.error('Error deleting client:', err);
      setError('Failed to delete client');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const searchClients = async (query: string): Promise<Client[]> => {
    try {
      const clientsCollection = database.get<Client>('clients');
      const results = await clientsCollection
        .query(
          Q.or(
            Q.where('name', Q.like(`%${Q.sanitizeLikeString(query)}%`)),
            Q.where('email', Q.like(`%${Q.sanitizeLikeString(query)}%`)),
            Q.where('phone', Q.like(`%${Q.sanitizeLikeString(query)}%`))
          )
        )
        .fetch();
      return results;
    } catch (err) {
      console.error('Error searching clients:', err);
      return [];
    }
  };

  return {
    clients,
    loading,
    error,
    loadClients,
    createClient,
    updateClient,
    deleteClient,
    searchClients,
  };
};

export const useClient = (id: string) => {
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadClient();

    // Subscribe to client changes
    const subscription = database
      .get<Client>('clients')
      .findAndObserve(id)
      .subscribe((data) => {
        setClient(data);
      });

    return () => subscription.unsubscribe();
  }, [id]);

  const loadClient = async () => {
    try {
      setLoading(true);
      const clientsCollection = database.get<Client>('clients');
      const data = await clientsCollection.find(id);
      setClient(data);
      setError(null);
    } catch (err) {
      console.error('Error loading client:', err);
      setError('Failed to load client');
    } finally {
      setLoading(false);
    }
  };

  return { client, loading, error, loadClient };
};
