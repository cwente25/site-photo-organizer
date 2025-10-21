# Quick Start Guide

Get the Site Photo Organizer app running in under 5 minutes!

## Installation

```bash
# Navigate to project
cd site-photo-organizer

# Install dependencies
npm install

# Start the app
npm start
```

## Run on Device

### Option 1: Physical Device (Recommended)
1. Install **Expo Go** app on your iOS or Android device
2. Run `npm start` in the terminal
3. Scan the QR code with your camera (iOS) or Expo Go app (Android)

### Option 2: iOS Simulator (Mac Only)
```bash
npm run ios
```

### Option 3: Android Emulator
```bash
npm run android
```

## First Steps

1. **Create a Project**
   - Tap the **+** button on the home screen
   - Name it (e.g., "Construction Site A")
   - Tap **Create**

2. **Take Your First Photo**
   - Open your project
   - Tap the **📷 camera button**
   - Take a photo
   - Name it immediately
   - Tap **Save**

3. **Organize Photos**
   - Long press any photo to enter selection mode
   - Select multiple photos
   - Use **Move** or **Delete** at the bottom

## Key Features

| Feature | How to Access |
|---------|---------------|
| Create Project | Home screen → **+** button |
| Take Photo | Project → **📷** button |
| Flash Control | Camera → **⚡** icon (cycles: Off → On → Auto) |
| Flip Camera | Camera → **🔄** button |
| Multi-Select | Project → **Select** button (top right) |
| Rename Photo | Long press photo → Select → Edit |
| Delete Photos | Long press → Select → **Delete** |
| Move Photos | Long press → Select → **Move** |
| Share Photo | Open photo → **📤 Share** |

## Workflow Example

**Daily site documentation workflow:**

1. Morning: Create project "Site Visit - Oct 16"
2. Arrive on site: Open project
3. Find issue: Tap camera → Take photo → Name "Crack in foundation" → Save
4. Find another: Tap camera → Take photo → Name "Water damage ceiling" → Save
5. Continue documenting all issues
6. End of day: Long press → Select all → Share to email/report

## Tips

- **Name photos immediately** while the context is fresh
- **Use descriptive names** like "North wall crack" instead of "Photo 1"
- **Create projects by date or location** for easy organization
- **Use batch move** to reorganize photos between projects later
- **Long press** is your friend for quick actions
- **Portrait mode** is locked for easier one-handed operation

## Troubleshooting

**Camera won't open?**
- Grant camera permission when prompted
- Check device settings → Privacy → Camera

**Photos not saving?**
- Check storage space on device
- Grant storage permissions

**App crashes?**
- Restart the Expo development server
- Clear cache: `npm start --clear`

## Need More Help?

See the full [README.md](./README.md) for detailed documentation.
