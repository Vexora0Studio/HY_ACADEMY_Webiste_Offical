# Security Specification: UserSettings

## 1. Data Invariants
- A user settings record must belong to the authenticated user (i.e., document ID and `userId` field must match the user's `uid`).
- Sensitivity values must be numeric and within standard bounds:
  - `generalSens`: [50, 300]
  - `adsSens`: [50, 300]
  - `gyroSens`: [100, 400]
  - `buttonSize`: [50, 250]
- Configuration strings must match valid enums:
  - `fingersPlay`: "2", "3", "4", "5"
  - `deviceType`: "phone", "tablet", "pc"
- Crucial metadata (`updatedAt`) must align with transaction server time (`request.time`).

## 2. The "Dirty Dozen" Payloads (Attacks that fail validation)
1. **Unauthenticated Read/Write**: Trying to read or write without login.
2. **Identity Spoofing (UID mismatch)**: UID document ID 'userA' with `userId` 'userB'.
3. **Identity Spoofing (Foreign save)**: Logged as 'userA' writing to document 'userB'.
4. **General Sensitivity Bounds OOB (High)**: `generalSens` = 999.
5. **General Sensitivity Bounds OOB (Low)**: `generalSens` = 10.
6. **ADS Sensitivity Bounds OOB (High)**: `adsSens` = 450.
7. **Gyro Sensitivity Bounds OOB (Low)**: `gyroSens` = 50.
8. **Button Size Bounds OOB**: `buttonSize` = 500.
9. **Invalid Fingers Configuration**: `fingersPlay` = "8".
10. **Invalid Device Type**: `deviceType` = "smartwatch".
11. **Client-mismatched or Fake Future Timestamp**: `updatedAt` set to future instead of server time.
12. **Ghost Fields Addition**: Injecting `isAdmin: true` into the settings document.

## 3. Test Runner Definition (Verification Concept)
We expect that placing any "Dirty Dozen" payload into a create/update write attempt will result in a `PERMISSION_DENIED` error. No unauthorized reads of other users' data are allowed.
