# MongoDB Database Schema – Pocket Money

Implemented Mongoose collections in `backend/src/modules/`:

1. `users` (`User.model.js`) — Indian mobile regex `^[6-9]\d{9}$`, OTP fields, refresh tokens, `bankDetails`, `status`.
2. `admins` (`Admin.model.js`) — `SUPER_ADMIN` accounts.
3. `manager` (`Manager.model.js`) — Single common Manager (`singletonKey: 'SINGLE_COMMON_MANAGER'` unique immutable index).
4. `categories` (`Category.model.js`) — Dynamic business categories.
5. `subcategories` (`Subcategory.model.js`) — Parent-linked subcategories (`{ categoryId, slug }` unique).
6. `projects` (`Project.model.js`) — Dynamic projects (`Draft`, `Active`, `Paused`, `Completed`, `Archived`).
7. `partners` (`Partner.model.js`) — Partner organizations & private commercial terms.
8. `customLeadForms` (`CustomLeadForm.model.js`) — Dynamic form fields per project.
9. `rewardConfigurations` & `rewardConfigurationVersions` — Versioned dynamic reward configs.
10. `leads` (`Lead.model.js`) — Customer details, `normalizedMobile` global duplicate index, consent, immutable `rewardSnapshot`, `rewardCredited`, `statusHistory`, `internalNotes` (Manager-only).
11. `leadVerificationLogs` (`LeadVerificationLog.model.js`) — Verification checklist & decision log.
12. `wallets` (`Wallet.model.js`) — One wallet per user (`totalEarned`, `pendingRewards`, `availableBalance`, `reservedWithdrawal`, `totalWithdrawn`).
13. `walletTransactions` (`WalletTransaction.model.js`) — Append-only ledger (`Reward Credit`, `Withdrawal Reservation`, `Withdrawal Debit`, `Withdrawal Reversal`, `Admin Adjustment`).
14. `withdrawalRequests` (`WithdrawalRequest.model.js`) — Payout requests & status history.
15. `paymentRecords` (`PaymentRecord.model.js`) — Confirmed manual Bank/UPI transfer records (`withdrawalRequestId` unique).
16. `notifications` (`Notification.model.js`) — Idempotent notifications (`{ recipientId, eventKey }` unique partial index).
17. `supportTickets` (`SupportTicket.model.js`) — User support tickets.
18. `termsAndConditions` & `userTermsAcceptance` — Versioned T&C records.
19. `auditLogs` (`AuditLog.model.js`) — Immutable audit trail.
20. `platformSettings` (`PlatformSettings.model.js`) — Configurable withdrawal limits and payout methods.
