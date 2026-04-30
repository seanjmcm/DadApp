# Security Specification - CringeVault

## 1. Data Invariants
- A Vault must have a valid `ownerId` matching the parent's UID.
- A Vault cannot have more than 3 recordings.
- Recordings must have a title and audio data.
- The `ownerId` is immutable.

## 2. Dirty Dozen Payloads (Rejects)

1. **Identity Spoofing**: `ownerId` doesn't match `auth.uid`.
2. **Resource Poisoning**: `vaultId` is 2KB long.
3. **Array Overflow**: `recordings` has 4 items.
4. **Size Poisoning**: `parentName` is 1000 characters.
5. **Unauthorized Update**: A non-owner attempts to change the `image`.
6. **Immutable Field Attack**: Attempting to change `ownerId` during update.
7. **Type Poisoning**: `recordings` is a string instead of an array.
8. **Shadow Field**: Adding `isAdmin: true` to the vault.
9. **Unauthenticated Write**: Creating a vault without being signed in.
10. **ID Poisoning**: Document ID contains malicious characters.
11. **Future Timestamp**: Setting `createdAt` to a future date instead of `request.time`.
12. **Broad List**: Anonymous user attempting to list all vaults.

These will all result in `PERMISSION_DENIED`.
