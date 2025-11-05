# Sales Rep App

A comprehensive offline-first mobile application for sales representatives to manage client visits, track activities, and synchronize data. Built with React Native, Expo bare workflow, and TypeScript.

## Features

- **Offline-First Architecture**: Full functionality without network connectivity
- **Client Management**: Create, view, edit, and delete client records
- **Product Catalog**: Manage product information and inventory
- **Visit Management**: Schedule and log both scheduled and unscheduled client visits
- **Location Tracking**: Automatic location capture during check-in/check-out
- **Background Sync**: Automatic data synchronization when online
- **Real-time Updates**: Reactive database with instant UI updates
- **Cross-Platform**: Runs on both iOS and Android

## Technology Stack

### Core Framework
- **React Native** 0.81.5
- **Expo** ~54.0.22 (Bare Workflow)
- **TypeScript** ~5.6.2

### Database & Storage
- **WatermelonDB** - Offline-first reactive database built on SQLite
- **AsyncStorage** - Key-value storage for settings and tokens

### State Management
- **Zustand** - Lightweight state management
- **TanStack Query** - Server state and cache management

### Location & Background Tasks
- **expo-location** - Location tracking and geolocation
- **expo-task-manager** - Background task execution
- **expo-background-fetch** - Background data synchronization

### Networking & Sync
- **Axios** - HTTP client for API communication
- **NetInfo** - Network status monitoring

### UI Components
- **React Navigation** - Navigation framework
- **React Native Paper** - Material Design components
- **React Hook Form** - Form management and validation

## Project Structure

```
reactnativesales/
├── src/
│   ├── api/                    # API client and endpoints
│   │   └── apiClient.ts
│   ├── components/             # Reusable UI components
│   ├── constants/              # App constants and config
│   ├── database/               # Database configuration
│   │   ├── models/            # WatermelonDB models
│   │   ├── schema/            # Database schema
│   │   └── index.ts           # Database initialization
│   ├── hooks/                  # Custom React hooks
│   │   ├── useClients.ts
│   │   ├── useProducts.ts
│   │   └── useVisits.ts
│   ├── navigation/             # Navigation configuration
│   │   ├── RootNavigator.tsx
│   │   └── MainTabNavigator.tsx
│   ├── screens/                # App screens
│   │   ├── Home/
│   │   ├── Clients/
│   │   ├── Products/
│   │   ├── Visits/
│   │   └── Settings/
│   ├── services/               # Business logic services
│   │   ├── LocationService.ts
│   │   └── SyncService.ts
│   ├── store/                  # Global state management
│   │   └── useAppStore.ts
│   ├── types/                  # TypeScript type definitions
│   │   └── index.ts
│   └── utils/                  # Utility functions
├── android/                    # Native Android project
├── ios/                        # Native iOS project
├── app.json                    # Expo configuration
├── App.tsx                     # Main application component
├── package.json                # Dependencies
└── tsconfig.json              # TypeScript configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- For iOS development:
  - macOS
  - Xcode 14+
  - CocoaPods
- For Android development:
  - Android Studio
  - Android SDK
  - Java Development Kit (JDK) 11+

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd reactnativesales
```

2. Install dependencies:
```bash
npm install
```

3. Install iOS pods (macOS only):
```bash
cd ios && pod install && cd ..
```

## Building and Running

### Option 1: Using Xcode (iOS)

1. Open the iOS project in Xcode:
```bash
open ios/salesapp.xcworkspace
```

2. Select your target device or simulator

3. Click the "Run" button or press `Cmd + R`

4. Xcode will build and deploy the app to the selected device/simulator

**Note**: For physical devices, you'll need to configure code signing in Xcode:
- Select the project in the navigator
- Go to "Signing & Capabilities"
- Select your development team
- Xcode will automatically manage provisioning profiles

### Option 2: Using Android Studio (Android)

1. Open Android Studio

2. Select "Open an Existing Project"

3. Navigate to and select the `android` folder

4. Wait for Gradle sync to complete

5. Select your target device or emulator from the device dropdown

6. Click the "Run" button or press `Shift + F10`

7. Android Studio will build and deploy the app

**Configuration Notes**:
- Ensure ANDROID_HOME environment variable is set
- SDK Platform 33+ should be installed
- For physical devices, enable USB debugging in Developer Options

### Option 3: Using Expo CLI (Development)

While this app uses bare workflow, you can still use Expo for development:

**iOS:**
```bash
npx expo run:ios
```

**Android:**
```bash
npx expo run:android
```

These commands will build and run the app on connected devices or emulators.

## Development

### Running TypeScript Compiler

Check for TypeScript errors:
```bash
npm run tsc
```

### Linting

Run ESLint:
```bash
npm run lint
```

### Database Models

The app uses WatermelonDB for offline data storage. Models are defined in `src/database/models/`:

- **Client**: Customer information
- **Product**: Product catalog
- **Visit**: Visit records and tracking
- **VisitProduct**: Products associated with visits
- **SyncQueue**: Pending sync operations

### Adding New Features

1. **Create Database Model** (if needed):
   - Add schema in `src/database/schema/index.ts`
   - Create model in `src/database/models/`
   - Add to models export in `src/database/models/index.ts`

2. **Create Custom Hook**:
   - Add hook in `src/hooks/` for data operations
   - Use database write operations
   - Add to sync queue for server sync

3. **Create Screens**:
   - Add screen components in `src/screens/`
   - Register routes in navigation

4. **Update Sync Service**:
   - Add sync logic for new entities in `src/services/SyncService.ts`

## Offline-First Architecture

### How It Works

1. **Local-First Operations**: All data operations happen on local SQLite database first
2. **Sync Queue**: Changes are added to a sync queue with operation type (CREATE/UPDATE/DELETE)
3. **Background Sync**: When online, sync service processes the queue and syncs with server
4. **Reactive Updates**: WatermelonDB observables ensure UI updates automatically

### Sync Process

```typescript
// Creating a new client
const client = await createClient(formData);
// Immediately available offline

// Added to sync queue automatically
await SyncService.addToSyncQueue(
  EntityType.CLIENT,
  client.id,
  SyncOperation.CREATE,
  formData
);

// Syncs when online
SyncService.syncAll();
```

## Location Tracking

The app tracks location during visit check-ins. Required permissions:

**iOS**:
- `NSLocationWhenInUseUsageDescription`
- `NSLocationAlwaysAndWhenInUseUsageDescription`

**Android**:
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION`

## API Configuration

Configure the backend API in Settings screen or update `src/api/apiClient.ts`:

```typescript
// Default base URL
private baseURL: string = 'https://api.example.com';
```

## Building for Production

### iOS Production Build

1. Open project in Xcode
2. Select "Any iOS Device" as target
3. Product → Archive
4. Follow the Xcode organizer workflow to distribute

### Android Production Build

1. Generate signing key:
```bash
keytool -genkey -v -keystore salesapp.keystore -alias salesapp -keyalg RSA -keysize 2048 -validity 10000
```

2. Configure in `android/app/build.gradle`:
```gradle
signingConfigs {
    release {
        storeFile file('salesapp.keystore')
        storePassword 'your-password'
        keyAlias 'salesapp'
        keyPassword 'your-password'
    }
}
```

3. Build release APK:
```bash
cd android && ./gradlew assembleRelease
```

4. Build release AAB (for Play Store):
```bash
cd android && ./gradlew bundleRelease
```

## Troubleshooting

### iOS Build Issues

**CocoaPods errors:**
```bash
cd ios
pod deintegrate
pod install
```

**Build failures after dependency update:**
```bash
cd ios
rm -rf Pods Podfile.lock
pod install
```

### Android Build Issues

**Gradle sync fails:**
```bash
cd android
./gradlew clean
./gradlew --stop
```

**Build cache issues:**
```bash
cd android
./gradlew cleanBuildCache
```

### Database Issues

**Reset database:**
- Uninstall and reinstall the app
- Or clear app data in device settings

## Testing

### Testing on Real Devices

**iOS:**
- Connect iPhone via USB
- Trust the computer on device
- Select device in Xcode
- Run the app

**Android:**
- Enable Developer Mode on device
- Enable USB Debugging
- Connect via USB
- Select device in Android Studio
- Run the app

## Contributing

1. Create a feature branch
2. Make your changes
3. Test on both iOS and Android
4. Submit a pull request

## License

[Add your license here]

## Support

For issues and questions, please [create an issue](link-to-issues).
