# Development Guide

## Quick Start for Developers

### Initial Setup

1. **Clone and install:**
```bash
git clone <repo-url>
cd reactnativesales
npm install
```

2. **iOS Setup** (macOS only):
```bash
cd ios && pod install && cd ..
```

3. **Start developing:**

For iOS in Xcode:
```bash
open ios/salesapp.xcworkspace
```

For Android in Android Studio:
```bash
# Open Android Studio and select the android/ folder
```

## Development Workflow

### Making Code Changes

1. **Edit source files** in `src/` directory
2. **Save changes** - Metro bundler will reload automatically
3. **Test on device/simulator**

### Hot Reload vs. Live Reload

- **Fast Refresh**: Automatically enabled - preserves component state
- **Full Reload**: Shake device → Reload (or Cmd+R in iOS simulator)

## Common Development Tasks

### Adding a New Screen

1. **Create screen component:**
```bash
touch src/screens/YourFeature/YourScreen.tsx
```

2. **Add to navigation:**
```typescript
// src/navigation/RootNavigator.tsx
<Stack.Screen
  name="YourScreen"
  component={YourScreen}
  options={{ title: 'Your Screen' }}
/>
```

3. **Navigate to it:**
```typescript
navigation.navigate('YourScreen' as never);
```

### Adding a New Database Entity

1. **Define types** in `src/types/index.ts`:
```typescript
export interface YourEntity {
  id: string;
  name: string;
  syncStatus: SyncStatus;
  createdAt: number;
  updatedAt: number;
}
```

2. **Add schema** in `src/database/schema/index.ts`:
```typescript
tableSchema({
  name: 'your_entities',
  columns: [
    { name: 'name', type: 'string' },
    { name: 'sync_status', type: 'string' },
    { name: 'created_at', type: 'number' },
    { name: 'updated_at', type: 'number' },
  ],
})
```

3. **Create model** in `src/database/models/YourEntity.ts`:
```typescript
import { Model } from '@nozbe/watermelondb';
import { field, date, readonly } from '@nozbe/watermelondb/decorators';

export default class YourEntity extends Model {
  static table = 'your_entities';

  @field('name') name!: string;
  @field('sync_status') syncStatus!: string;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}
```

4. **Add to models export**:
```typescript
// src/database/models/index.ts
import YourEntity from './YourEntity';
export const models = [...existingModels, YourEntity];
```

5. **Create custom hook** in `src/hooks/useYourEntities.ts`:
```typescript
export const useYourEntities = () => {
  const [entities, setEntities] = useState<YourEntity[]>([]);

  useEffect(() => {
    const subscription = database
      .get<YourEntity>('your_entities')
      .query()
      .observe()
      .subscribe(setEntities);
    return () => subscription.unsubscribe();
  }, []);

  const createEntity = async (data: any) => {
    // Implementation
  };

  return { entities, createEntity };
};
```

6. **Update Sync Service** for server synchronization

7. **Run database migrations**:
   - Uninstall and reinstall app, or
   - Implement proper migration in `src/database/migrations/`

### Testing Location Features

**iOS Simulator:**
- Debug → Location → Custom Location
- Enter coordinates or select from presets

**Android Emulator:**
- Extended Controls (... button)
- Location → Set coordinates

### Testing Offline Mode

**iOS Simulator:**
- Settings → Developer → Network Link Conditioner
- Or disconnect Mac from network

**Android Emulator:**
- Extended Controls → Cellular → Data status: Off

**Physical Devices:**
- Enable Airplane Mode
- Or disable WiFi and cellular data

### Debugging

#### React Native Debugger

1. **Enable Debug Mode:**
   - Shake device or Cmd+D (iOS) / Cmd+M (Android)
   - Select "Debug"

2. **Use Chrome DevTools:**
   - Open: chrome://inspect
   - Or automatically opens in Chrome

3. **Console logs:**
```typescript
console.log('Debug message');
console.warn('Warning');
console.error('Error');
```

#### React Native DevTools

```bash
npx react-devtools
```

#### Flipper (Advanced)

1. Install Flipper Desktop
2. Enable in debug builds
3. Inspect: Network, Databases, Logs, Layout

### Database Inspection

#### iOS Simulator

```bash
# Find the database
find ~/Library/Developer/CoreSimulator/Devices -name "*.db"

# Open with SQLite browser
sqlite3 /path/to/database.db
```

#### Android Emulator

```bash
# Access device shell
adb shell

# Navigate to app data
cd /data/data/com.salesapp.mobile/databases/

# Pull database to computer
adb pull /data/data/com.salesapp.mobile/databases/watermelon.db ./
```

### Performance Profiling

#### React Native Performance Monitor

- Shake device → "Show Perf Monitor"
- Shows: JS frame rate, UI frame rate, memory

#### Xcode Instruments

1. Product → Profile (Cmd+I)
2. Select instrument: Time Profiler, Allocations, etc.
3. Record and analyze

#### Android Studio Profiler

1. Run → Profile app
2. Monitor: CPU, Memory, Network, Energy

## Build Configurations

### Development Build

**iOS:**
```bash
# Debug build
npx expo run:ios --configuration Debug
```

**Android:**
```bash
# Debug build
npx expo run:android --variant debug
```

### Release Build (Testing)

**iOS:**
```bash
# Release build (not for distribution)
npx expo run:ios --configuration Release
```

**Android:**
```bash
# Release build
npx expo run:android --variant release
```

## Troubleshooting

### Metro Bundler Issues

**Clear cache:**
```bash
npx react-native start --reset-cache
# or
npm start -- --reset-cache
```

**Kill Metro:**
```bash
pkill -f "node.*metro" # macOS/Linux
```

### iOS Build Issues

**Clean build:**
```bash
cd ios
xcodebuild clean
rm -rf ~/Library/Developer/Xcode/DerivedData/*
pod deintegrate && pod install
cd ..
```

**Pod install issues:**
```bash
cd ios
pod repo update
pod install
cd ..
```

### Android Build Issues

**Clean Gradle:**
```bash
cd android
./gradlew clean
./gradlew --stop
cd ..
```

**Clear Gradle cache:**
```bash
rm -rf ~/.gradle/caches/
```

### Node Modules Issues

**Clean reinstall:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Database Issues

**Reset database:**
- Uninstall app from device/simulator
- Reinstall

**Or manually delete:**
- iOS: Delete app data in Settings
- Android: Settings → Apps → Sales Rep App → Clear Data

## Code Style

### TypeScript

- Use strict mode
- Define interfaces for all data structures
- Avoid `any` type
- Use readonly where appropriate

### React Components

```typescript
// Functional components with TypeScript
const MyComponent: React.FC<Props> = ({ prop1, prop2 }) => {
  // Component logic
  return <View>...</View>;
};

export default MyComponent;
```

### Naming Conventions

- **Components**: PascalCase (e.g., `ClientForm`)
- **Files**: PascalCase for components (e.g., `ClientForm.tsx`)
- **Hooks**: camelCase with 'use' prefix (e.g., `useClients`)
- **Services**: PascalCase (e.g., `LocationService`)
- **Constants**: UPPER_SNAKE_CASE

### File Organization

```
ComponentName/
├── ComponentName.tsx       # Main component
├── ComponentName.styles.ts # Styles (if separate)
├── ComponentName.test.tsx  # Tests
└── index.ts               # Export
```

## Git Workflow

### Branch Naming

- `feature/description` - New features
- `bugfix/description` - Bug fixes
- `hotfix/description` - Urgent fixes
- `refactor/description` - Code refactoring

### Commit Messages

```
feat: Add client search functionality
fix: Correct location permission check
refactor: Simplify sync service logic
docs: Update API documentation
test: Add tests for useClients hook
```

### Before Committing

1. **Run TypeScript check:**
```bash
npm run tsc
```

2. **Run linter:**
```bash
npm run lint
```

3. **Test on both platforms** (if UI changes)

## Useful Commands

### Metro Commands

```bash
# Start Metro bundler
npm start

# Start with cache reset
npm start -- --reset-cache

# Port already in use
npx react-native start --port=8082
```

### iOS Commands

```bash
# List simulators
xcrun simctl list devices

# Boot simulator
xcrun simctl boot "iPhone 14"

# Install app on simulator
xcrun simctl install booted path/to/app

# Clear all simulators
xcrun simctl erase all
```

### Android Commands

```bash
# List devices/emulators
adb devices

# Install APK
adb install path/to/app.apk

# Clear app data
adb shell pm clear com.salesapp.mobile

# View logs
adb logcat

# Reverse port (for API calls)
adb reverse tcp:3000 tcp:3000
```

## Resources

### Documentation

- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [WatermelonDB Docs](https://nozbe.github.io/WatermelonDB/)
- [React Navigation](https://reactnavigation.org/)

### Tools

- [React Native Debugger](https://github.com/jhen0409/react-native-debugger)
- [Flipper](https://fbflipper.com/)
- [Reactotron](https://github.com/infinitered/reactotron)

### Community

- [React Native Discord](https://discord.gg/react-native)
- [Expo Discord](https://discord.gg/expo)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/react-native)

## Getting Help

1. **Check documentation** - Start with README.md and ARCHITECTURE.md
2. **Search issues** - Look for similar problems in GitHub issues
3. **Ask the team** - Reach out to other developers
4. **Create an issue** - Provide details: error message, steps to reproduce, environment

Happy coding! 🚀
