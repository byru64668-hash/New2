SCHOOLTRACK EAPIHS — TWO MODES + SMART ITEM SCANNER

CONTENTS
- Guest Mode: view dashboard and inventory only.
- Admin Mode: add/edit/delete inventory, borrow/return items, track repair and missing/found items, submit reports, view history, backup/restore, and export CSV.
- Category-first item selection: choose an equipment category, then the Specific Item dropdown shows only items in that category. The form does not show technical category-level labels.
- Multi-item Smart Photo Scanner: choose a supported school item (such as chair, laptop, keyboard, mouse, monitor/TV, book, sports ball, badminton racket, bottle, scissors, backpack, clock, cup, bowl, remote control or baseball bat), take/upload a photo, and estimate visible matching objects. Admin confirmation is required before the quantity is added to inventory.
- Dashboard totals: total, available, borrowed, repair, missing.
- Local storage, maroon and green theme, Times New Roman, click sound, dark mode, PWA/offline app shell.

IMPORTANT SCANNER NOTES
The scanner uses TensorFlow.js and the COCO-SSD Lite object-detection model in the browser. The first scan needs an internet connection to download the model and libraries. Once loaded, image detection runs in the browser; the selected photo is not sent to a SchoolTrack server. It supports only a limited set of COCO object classes, mapped to selected school inventory item names. It does NOT recognize every school item: printers, routers, fans, brooms, hammers, microscopes and many other equipment types are not supported by this model. Similar objects can be confused (for example, COCO “sports ball” cannot distinguish basketball from volleyball, and “tv” cannot verify a computer monitor). Overlapping, hidden, distant, or poorly lit objects can be missed. Always inspect the photo and confirm the count before adding stock.

ACCESS AND DATA LIMITATIONS
There is no login, password, Firebase, or Supabase. Guest and Admin are separate app modes, but Admin Mode is NOT password-protected: anyone who can open the app can choose Admin Mode. This is a mode switch for convenience, not secure access control. Do not use it to protect confidential records.

Inventory, reports, and history are stored only in the browser/device that is using the app. They do not automatically sync to other phones. Use Download Backup regularly and keep the backup file safe. Clearing browser/site data may erase local records.

GITHUB PAGES / INSTALLATION
1. Extract this ZIP.
2. Upload all files together to the root of your GitHub repository (keep the file names and folder level unchanged).
3. Enable GitHub Pages for the repository if it is not already enabled.
4. Open the published HTTPS website on the phone.
5. Choose Guest Mode or Admin Mode.
6. For the scanner, allow camera/photo access and use a clear photo. The first scan needs internet.
7. In Chrome, use the browser menu and choose Install app or Add to Home screen if offered.

This package has not been live-tested on your specific Android phone or GitHub Pages deployment. Test the scanner with actual school photos before using its count for official inventory.

UPDATED ADD ITEM CATEGORIES
ICT Equipment, Furniture, Electrical Equipment, Classroom Supplies, Sports Equipment, Cleaning Equipment, Maintenance Tools, Laboratory Equipment, Library Resources, and Safety and First Aid. Select a category first; the Specific Item dropdown then shows only matching items. A short branded loading animation appears when the app starts.
