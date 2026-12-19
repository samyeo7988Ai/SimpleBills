SAM BUSINESS V2.1

Android-first PWA for 椰酒哥Sam 椰花露. MYR (RM), Chinese + English labels.

Upgrade notes:
- Keeps the existing localStorage key sam_business_v1 so V1.0/V2.0 data remains visible on the same browser, device and GitHub Pages origin.
- Preserves products, customers, documents, stock, expenses and settings.
- Includes V2.0 features: product cost price, stock deduction on newly saved non-quotation sales, expense records and payment collection.
- Moves profit figures off the home dashboard into Settings > Profit Report.
- First use requires setting a 6-digit PIN; later access requires the PIN. PIN can be changed after unlocking.
- PIN is stored as a salted SHA-256 digest, not plain text. This is a basic app-level privacy barrier, not strong security against someone with device/browser storage access.
- Gross profit = non-quotation sales total minus recorded item costs. Net profit = gross profit minus recorded expenses. Historical documents without saved cost prices may make profit estimates inaccurate.
- Stock is deducted only for new sales after V2.0; historical documents are not retroactively adjusted.
- Data remains local to this browser. Export backups regularly. Do not upload backup JSON to a public GitHub repository.
- Printing uses Android print services; direct Bluetooth ESC/POS support is not guaranteed by a browser PWA.

Deploy all 7 files to the GitHub Pages repository root, replacing the same-named files. Keep the same repository and site URL. After deployment, refresh the site twice or close/reopen it to update the service worker. Never clear browser storage when preserving business records.
