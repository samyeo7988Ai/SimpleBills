SAM BUSINESS V2.0

Android-first PWA for 椰酒哥Sam 椰花露. MYR (RM), Chinese + English labels.

Upgrade notes:
- Keeps the existing localStorage key sam_business_v1 so V1.0 data remains visible on the same browser/device.
- Existing backup JSON can be restored through Settings > Import backup.
- Adds product cost price, stock deduction on newly saved non-quotation sales, expense records, gross-profit estimate, and partial payment collection.
- Stock is deducted only for new sales after V2.0 is installed; historical documents are not retroactively adjusted.
- Data remains local to this browser. Export backups regularly.
- Printing uses Android print services; direct Bluetooth ESC/POS support is not guaranteed by a browser PWA.

Deploy all 7 files to the GitHub Pages repository root. After deployment, close/reopen the site or refresh twice to update the service worker.
