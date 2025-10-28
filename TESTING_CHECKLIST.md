# Site Photo Organizer - Testing Checklist

## Test Date: ___________
## Tester: ___________
## Device: ___________
## OS Version: ___________

---

## 1. Project Management

### Creating Projects
- [ ] Tap "+" button opens create dialog
- [ ] Can enter project name
- [ ] "Create" button creates project
- [ ] New project appears on home screen
- [ ] Project shows 0 photos initially
- [ ] "Cancel" closes dialog without creating

**Issues Found:**
_______________________________________________________

### Viewing Projects
- [ ] Projects display in grid/list
- [ ] Project name is visible
- [ ] Photo count is accurate
- [ ] Can tap project to open
- [ ] Projects sorted properly (by date/name)

**Issues Found:**
_______________________________________________________

### Renaming Projects
- [ ] Long press on project shows options
- [ ] "Rename" option available
- [ ] Can enter new name
- [ ] Name updates after save
- [ ] Cancel doesn't change name

**Issues Found:**
_______________________________________________________

### Deleting Projects
- [ ] Long press shows "Delete" option
- [ ] Confirmation dialog appears
- [ ] Confirming deletes project and all photos
- [ ] Canceling keeps project
- [ ] Deleted project removed from list

**Issues Found:**
_______________________________________________________

---

## 2. Camera Functionality

### Opening Camera
- [ ] Camera button visible in project screen
- [ ] Tapping opens camera
- [ ] Camera permission requested if needed
- [ ] Camera preview displays correctly
- [ ] Can see camera controls (flash, flip, capture)

**Issues Found:**
_______________________________________________________

### Flash Controls
- [ ] Flash button visible
- [ ] Can toggle flash on/off/auto
- [ ] Flash indicator shows current state
- [ ] Flash actually works when capturing

**Issues Found:**
_______________________________________________________

### Camera Switching
- [ ] Flip camera button visible
- [ ] Can switch between front/rear camera
- [ ] Switch is smooth (no crash)
- [ ] Both cameras work properly

**Issues Found:**
_______________________________________________________

### Photo Capture
- [ ] Capture button visible and accessible
- [ ] Tapping captures photo
- [ ] Photo quality is acceptable
- [ ] Capture is fast (< 2 seconds)
- [ ] No lag or freezing

**Issues Found:**
_______________________________________________________

---

## 3. Photo Naming & Saving

### Immediate Naming Modal
- [ ] Modal appears immediately after capture
- [ ] Photo preview shown in modal
- [ ] Text input field is visible
- [ ] Keyboard opens automatically
- [ ] Can type photo name
- [ ] "Save" button visible
- [ ] "Retake" button visible

**Issues Found:**
_______________________________________________________

### Saving Photo
- [ ] Tapping "Save" saves photo
- [ ] Photo appears in project grid
- [ ] Photo name is preserved
- [ ] Photo count increments
- [ ] Returns to camera or project screen

**Issues Found:**
_______________________________________________________

### Retake Functionality
- [ ] "Retake" discards photo
- [ ] Returns to camera
- [ ] Can capture new photo
- [ ] No duplicate photos created

**Issues Found:**
_______________________________________________________

---

## 4. Photo Viewing

### Photo Grid
- [ ] Photos display in grid layout
- [ ] Grid is responsive (fits screen)
- [ ] Thumbnails load properly
- [ ] Photo names visible under thumbnails
- [ ] Grid scrolls smoothly
- [ ] Performance is good with 10+ photos

**Issues Found:**
_______________________________________________________

### Photo Detail View
- [ ] Tapping photo opens detail view
- [ ] Full-size photo displays
- [ ] Photo name shown
- [ ] Capture date/time shown
- [ ] Can zoom/pinch photo
- [ ] Can swipe between photos
- [ ] Back button returns to grid

**Issues Found:**
_______________________________________________________

---

## 5. Photo Organization

### Renaming Photos
- [ ] Rename option available (long press or detail)
- [ ] Current name pre-filled
- [ ] Can edit name
- [ ] "Save" updates name
- [ ] Name updates in grid
- [ ] "Cancel" keeps old name

**Issues Found:**
_______________________________________________________

### Deleting Photos
- [ ] Delete option available
- [ ] Confirmation dialog appears
- [ ] Confirming deletes photo
- [ ] Photo removed from grid
- [ ] Photo count decrements
- [ ] File actually deleted from storage

**Issues Found:**
_______________________________________________________

### Moving Photos
- [ ] Move option available
- [ ] Shows list of other projects
- [ ] Can select destination project
- [ ] Photo moves to new project
- [ ] Photo removed from source project
- [ ] Photo appears in destination project
- [ ] Photo counts update correctly

**Issues Found:**
_______________________________________________________

---

## 6. Batch Operations

### Selection Mode
- [ ] "Select" button visible
- [ ] Tapping enters selection mode
- [ ] Can tap photos to select
- [ ] Selected photos have visual indicator (checkmark)
- [ ] Selection count shown
- [ ] "Select All" button works
- [ ] Can deselect individual photos
- [ ] "Cancel" exits selection mode

**Issues Found:**
_______________________________________________________

### Batch Delete
- [ ] "Delete" button appears in selection mode
- [ ] Shows count of selected photos
- [ ] Confirmation dialog appears
- [ ] Confirming deletes all selected
- [ ] All selected photos removed
- [ ] Returns to normal mode
- [ ] Photo count updates

**Issues Found:**
_______________________________________________________

### Batch Move
- [ ] "Move" button appears in selection mode
- [ ] Shows list of destination projects
- [ ] Can select destination
- [ ] All selected photos move
- [ ] Photos appear in destination
- [ ] Photos removed from source
- [ ] Counts update correctly

**Issues Found:**
_______________________________________________________

---

## 7. Sharing & Export

### Share Single Photo
- [ ] Share button/option available
- [ ] Native share sheet opens
- [ ] Can share via various apps
- [ ] Shared photo has correct name
- [ ] Photo quality maintained
- [ ] Sharing completes successfully

**Issues Found:**
_______________________________________________________

### Share Multiple Photos
- [ ] Can select multiple in batch mode
- [ ] Share option available for batch
- [ ] All photos shared together
- [ ] Share sheet works properly

**Issues Found:**
_______________________________________________________

---

## 8. User Experience

### Navigation
- [ ] Back buttons work correctly
- [ ] Navigation is intuitive
- [ ] No unexpected screen transitions
- [ ] Can't get stuck on any screen

**Issues Found:**
_______________________________________________________

### Performance
- [ ] App starts quickly (< 3 seconds)
- [ ] Screens load fast
- [ ] No noticeable lag
- [ ] Smooth scrolling
- [ ] Camera is responsive
- [ ] Works well with 50+ photos

**Issues Found:**
_______________________________________________________

### Visual Design
- [ ] Text is readable
- [ ] Buttons are easy to tap
- [ ] Colors/contrast are good
- [ ] Layout looks professional
- [ ] Icons are clear
- [ ] Spacing is appropriate

**Issues Found:**
_______________________________________________________

### Haptic Feedback
- [ ] Haptics on button taps (if applicable)
- [ ] Haptics on photo capture
- [ ] Haptics on long press
- [ ] Haptics not overwhelming

**Issues Found:**
_______________________________________________________

---

## 9. Error Handling

### Camera Errors
- [ ] Handles denied camera permission
- [ ] Shows helpful message if camera fails
- [ ] Doesn't crash on camera errors

**Issues Found:**
_______________________________________________________

### Storage Errors
- [ ] Handles low storage gracefully
- [ ] Shows error if save fails
- [ ] Doesn't lose photos on errors

**Issues Found:**
_______________________________________________________

### General Stability
- [ ] No crashes during normal use
- [ ] No data loss
- [ ] Recovers from errors gracefully

**Issues Found:**
_______________________________________________________

---

## 10. Offline Functionality

### Offline Usage
- [ ] All features work without internet
- [ ] Photos save locally
- [ ] App starts without internet
- [ ] No cloud sync required

**Issues Found:**
_______________________________________________________

---

## 11. Data Persistence

### App Restart
- [ ] Projects persist after closing app
- [ ] Photos persist after closing app
- [ ] Photo names/data intact after restart
- [ ] No data loss on restart

**Issues Found:**
_______________________________________________________

### Long-term Storage
- [ ] Photos remain after days/weeks
- [ ] No corruption over time
- [ ] Storage size reasonable

**Issues Found:**
_______________________________________________________

---

## Priority Issues to Fix

### Critical (App Breaking)
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________

### High Priority (Major Features Broken)
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________

### Medium Priority (UX Issues)
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________

### Low Priority (Nice to Have)
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________

---

## Feature Requests / Enhancements
1. _______________________________________________________
2. _______________________________________________________
3. _______________________________________________________
4. _______________________________________________________
5. _______________________________________________________

---

## Overall Assessment

**Overall Score:** _____ / 10

**Best Features:**
_______________________________________________________

**Biggest Issues:**
_______________________________________________________

**Ready for Production?** Yes / No

**Notes:**
_______________________________________________________
_______________________________________________________
_______________________________________________________
