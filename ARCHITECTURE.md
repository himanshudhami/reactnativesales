# Sales Rep App - Architecture Documentation

## Overview

This document describes the architecture and design decisions for the Sales Rep App, an offline-first mobile application built with React Native and Expo bare workflow.

## Architecture Principles

### 1. Offline-First Design

The app follows an offline-first architecture where:
- All operations work without network connectivity
- Data is stored locally in SQLite via WatermelonDB
- Changes are queued and synced when connectivity is restored
- UI updates are reactive and real-time using observables

### 2. Layer Separation

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (Screens, Components, Navigation)      │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│          Business Logic Layer           │
│    (Hooks, Services, State Management)  │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│           Data Layer                    │
│   (WatermelonDB, Models, Sync Queue)    │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         Platform Layer                  │
│    (SQLite, Location APIs, Storage)     │
└─────────────────────────────────────────┘
```

## Core Components

### Database Layer (WatermelonDB)

**Why WatermelonDB?**
- Built specifically for React Native
- Lazy loading for large datasets
- Observable queries for reactive UI
- Fast performance with optimized SQLite
- Great offline support

**Schema Design:**

```typescript
// Example: Client schema
{
  name: 'clients',
  columns: [
    { name: 'name', type: 'string' },
    { name: 'email', type: 'string', isOptional: true },
    { name: 'latitude', type: 'number', isOptional: true },
    { name: 'sync_status', type: 'string' },
    { name: 'server_id', type: 'string', isOptional: true },
    { name: 'created_at', type: 'number' },
    { name: 'updated_at', type: 'number' }
  ]
}
```

**Key Fields:**
- `sync_status`: Tracks if record is synced ('synced', 'pending', 'conflict', 'error')
- `server_id`: Maps local record to server record for updates/deletes
- `created_at`/`updated_at`: Timestamps for conflict resolution

### Custom Hooks Pattern

Each entity has custom hooks for data operations:

```typescript
// Example: useClients hook
export const useClients = () => {
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    // Subscribe to database changes
    const subscription = database
      .get<Client>('clients')
      .query()
      .observe()
      .subscribe(setClients);

    return () => subscription.unsubscribe();
  }, []);

  // CRUD operations
  const createClient = async (data: ClientFormData) => {
    // 1. Write to local DB
    const client = await database.write(async () => {
      return await database.get<Client>('clients').create(...)
    });

    // 2. Add to sync queue
    await SyncService.addToSyncQueue(
      EntityType.CLIENT,
      client.id,
      SyncOperation.CREATE,
      data
    );

    return client;
  };

  return { clients, createClient, ... };
};
```

**Benefits:**
- Encapsulates data access logic
- Provides reactive updates via observables
- Handles sync queue automatically
- Easy to test and maintain

### Sync Service

The `SyncService` manages bidirectional data synchronization:

**Sync Queue Design:**

```typescript
interface SyncQueue {
  id: string;
  entityType: EntityType;      // 'client', 'product', 'visit'
  entityId: string;             // Local record ID
  operation: SyncOperation;      // 'create', 'update', 'delete'
  data: string;                 // JSON stringified data
  retryCount: number;           // Number of failed attempts
  createdAt: number;            // When added to queue
  lastAttempt?: number;         // Last sync attempt time
}
```

**Sync Flow:**

```
User Action
    ↓
Write to Local DB (immediate)
    ↓
Add to Sync Queue
    ↓
Update UI (reactive)
    ↓
[When Online]
    ↓
Process Sync Queue
    ↓
Send to Server API
    ↓
Update local record with server_id
    ↓
Remove from sync queue
```

**Conflict Resolution:**
- Last-write-wins strategy
- Server timestamp compared with local timestamp
- Conflicts flagged with 'conflict' sync_status
- Manual resolution in UI (future enhancement)

### Location Service

**Capabilities:**
- Foreground location tracking
- Background location tracking with notifications
- Permission management
- Distance calculation between coordinates

**Usage in Visits:**
```typescript
// Check-in captures location
const location = await LocationService.getCurrentLocation();
await visit.update((v) => {
  v.latitude = location.latitude;
  v.longitude = location.longitude;
  v.checkInTime = Date.now();
});
```

### State Management (Zustand)

Used for global app state (settings, UI state):

```typescript
interface AppState {
  settings: AppSettings;
  isLoading: boolean;

  // Actions
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
}

export const useAppStore = create<AppState>((set) => ({...}));
```

**Why Zustand?**
- Lightweight (< 1KB)
- Simple API
- No boilerplate
- Great TypeScript support
- Sufficient for app settings and UI state

### Navigation Structure

```
RootNavigator (Stack)
├── MainTabs (Bottom Tabs)
│   ├── Home
│   ├── Clients
│   ├── Products
│   ├── Visits
│   └── Settings
├── ClientForm (Modal)
├── ClientDetail (Modal)
├── ProductForm (Modal)
├── ProductDetail (Modal)
├── VisitForm (Modal)
├── VisitDetail (Modal)
└── VisitCheckIn (Modal)
```

## Data Flow

### Creating a New Record

```
User fills form → Submit
        ↓
Validate data
        ↓
Create record in WatermelonDB
        ↓
Add to sync queue (status: 'pending')
        ↓
Observable triggers UI update
        ↓
Record visible immediately (offline)
        ↓
[When online]
        ↓
Sync service processes queue
        ↓
POST to server API
        ↓
Receive server_id
        ↓
Update local record
        ↓
Mark as 'synced'
        ↓
Remove from sync queue
```

### Updating a Record

```
User edits form → Save
        ↓
Update record in WatermelonDB
        ↓
Set sync_status = 'pending'
        ↓
Add to sync queue (operation: 'update')
        ↓
Observable triggers UI update
        ↓
[When online]
        ↓
PUT to server API with server_id
        ↓
Mark as 'synced'
        ↓
Remove from sync queue
```

### Pulling from Server

```
User triggers sync / Auto-sync
        ↓
Check network status
        ↓
GET data from server
        ↓
For each server record:
        ↓
    Check if exists locally (by server_id)
        ↓
    If exists:
        ├─ Compare timestamps
        ├─ Update if server newer
        └─ Flag conflict if local has pending changes
    If not exists:
        └─ Create local record
        ↓
Mark all synced records as 'synced'
```

## Security Considerations

### Data Storage

1. **Local Database**: SQLite database is encrypted on device (handled by OS)
2. **Secure Storage**: Auth tokens stored in `expo-secure-store` (Keychain on iOS, KeyStore on Android)
3. **AsyncStorage**: Used only for non-sensitive app settings

### API Authentication

```typescript
// Interceptor adds auth token to all requests
axios.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Permissions

**iOS:**
- Location permissions requested at runtime
- Background location requires separate permission
- Configured in Info.plist via expo plugins

**Android:**
- Runtime permissions for location
- Background location (Android 10+) requires additional permission
- Configured in AndroidManifest.xml

## Performance Optimizations

### Database

1. **Lazy Loading**: WatermelonDB loads only visible records
2. **Indexing**: Key fields (client_id, product_id) are indexed
3. **Batch Operations**: Multiple writes in single transaction

### UI

1. **FlatList**: Efficient rendering of large lists
2. **React.memo**: Prevent unnecessary re-renders
3. **Observables**: Only update affected components

### Sync

1. **Debouncing**: Sync operations are debounced
2. **Retry Logic**: Failed syncs retry with exponential backoff
3. **Background Tasks**: Sync continues in background

## Testing Strategy

### Unit Tests
- Custom hooks (data operations)
- Services (sync, location)
- Utilities and helpers

### Integration Tests
- Database operations
- Sync service with mock API
- Navigation flows

### E2E Tests
- Critical user flows
- Offline/online transitions
- Data synchronization

## Future Enhancements

### Phase 2 Features

1. **Advanced Conflict Resolution**
   - UI for resolving sync conflicts
   - Field-level merge options

2. **Media Attachments**
   - Photos for visits and clients
   - Document attachments
   - Offline image caching

3. **Analytics & Reporting**
   - Visit statistics
   - Sales performance
   - Location-based insights

4. **Push Notifications**
   - Visit reminders
   - Sync status updates
   - New assignments

5. **Multi-User Support**
   - Team management
   - Visit assignments
   - Territory management

### Technical Improvements

1. **Database Migrations**
   - Schema versioning
   - Migration scripts
   - Rollback support

2. **Advanced Caching**
   - Image caching
   - API response caching
   - Selective sync

3. **Offline Maps**
   - Cached map tiles
   - Route planning
   - Geofencing

## Deployment

### iOS

1. **Development**: Direct installation via Xcode
2. **TestFlight**: Beta testing distribution
3. **App Store**: Production release

### Android

1. **Development**: Direct installation via Android Studio
2. **Internal Testing**: Google Play Console internal track
3. **Beta**: Closed/open beta testing
4. **Production**: Play Store release

## Monitoring & Maintenance

### Logging

- Error logging with context
- Sync operation logs
- Performance metrics

### Analytics

- User engagement metrics
- Feature usage tracking
- Error rate monitoring

### Updates

- OTA updates for JS bundle (future)
- Native updates via app stores
- Database migration on updates

## Conclusion

This architecture provides a solid foundation for an offline-first mobile application with the following key benefits:

- ✅ Works completely offline
- ✅ Real-time reactive UI
- ✅ Reliable data synchronization
- ✅ Scalable and maintainable
- ✅ Cross-platform (iOS & Android)
- ✅ Native build and deployment support

The modular design allows for easy extension and maintenance as the app grows.
