# بنك الدم المصري — Egyptian Blood Bank

مشروع تخرج: منصة ويب لبنك الدم المصري تربط المتبرعين بالمستشفيات.

## Stack
- **Frontend**: Pure HTML + Tailwind CSS CDN + Font Awesome + Leaflet.js (map)
- **Backend**: localStorage (no server-side backend)
- **Server**: `serve` (npx) — static file server on port 5000

## Project Directory
All files live in: `مشروع التخرج/` (Arabic-named directory)

## Pages
| Page | Description |
|------|-------------|
| `index.html` | الصفحة الرئيسية |
| `register.html` | تسجيل متبرع |
| `login.html` | دخول المستخدم |
| `user-dashboard.html` | لوحة تحكم المتبرع (pending only + donor/patient archives) |
| `user-reports.html` | تقارير المتبرع |
| `Patient_page.html` | نموذج طلب دم للمريض |
| `hospital-dashboard.html` | لوحة تحكم المستشفى (pending only + blood/patient/waiting archives) |
| `hospital-reports.html` | تقارير المستشفى |
| `admin-login.html` | دخول الأدمن |
| `admin-dashboard.html` | لوحة تحكم الأدمن (+ archive tab + map link) |
| `admin-reports.html` | تقارير الأدمن |
| `admin-map.html` | خريطة Leaflet لمواقع المتبرعين (NEW) |
| `search.html` | البحث عن متبرع |
| `terms.html` | شروط التبرع |
| `risks.html` | موانع التبرع |
| `benefits.html` | فوائد التبرع |
| `contact.html` | تواصل معنا |

## Key JS Files
| File | Responsibility |
|------|----------------|
| `js/main.js` | localStorage helpers, auth, blood requests, patients, inventory auto-increment on approve |
| `js/hospital.js` | Hospital logic, archive render functions, waiting list archive, admin archive |
| `js/register.js` | Donor registration |
| `js/search.js` | Hospital search and inventory display |

## localStorage Keys (DATA_KEYS in main.js)
- `bloodBank_donors` — registered donors (adminStatus: pending/approved)
- `bloodBank_hospitals` — approved hospitals
- `bloodBank_pendingHospitals` — hospitals awaiting approval
- `bloodBank_inventory` — blood inventory per hospital (auto-incremented on blood request approval)
- `bloodBank_bloodRequests` — donor blood requests (status: pending/approved/rejected/cancelled_approved_elsewhere)
- `bloodBank_patients` — patient blood transfer requests (status: pending/approved/rejected)
- `bloodBank_waitingList` — hospital waiting list (status: undefined=active / archived)
- `bloodBank_contactMessages` — contact form submissions
- `bloodBank_activityLog` — system activity feed

## Credentials
- **Admin**: email=`admin@bloodbank.eg`, password=`admin123`
- **Hospital login**: password=`hospital123` (shared for all seeded hospitals)

## Archive Logic
- **User dashboard**: shows only `pending` blood requests; approved/rejected go to donor archive. Same for patient requests.
- **Hospital dashboard**: `renderHospitalBloodRequests` shows only pending; `renderHospitalBloodRequestsArchive` shows approved/rejected. Patients and waiting list have separate archive sections.
- **Waiting list**: archive button sets `status='archived'`; `renderHospitalWaitingList` filters out archived.
- **Inventory auto-increment**: `updateBloodRequestStatus` in main.js increments `inv[hospitalId][bloodType]` when status → approved.
- **Admin archive tab**: calls `renderAdminArchive()` — shows all approved blood requests + patients.
- **Admin map**: `admin-map.html` uses Leaflet + OpenStreetMap, maps donor city to Egyptian city coords, red circle markers with blood-type color, filterable by blood type.

## Workflow
```
Start application: npx serve "مشروع التخرج" -p 5000
```
