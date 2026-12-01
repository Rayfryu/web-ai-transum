import {
  RouteStop,
  StationStop,
  TransitRoute,
  TransitStep,
  TransportMode,
} from '../types/transit';
import {
  fetchRealtimeRoadRoute,
  geocodeJabodetabekPlace,
  computeDynamicEtaWib,
  synchronizeRouteDuration,
  formatHubLabel,
  formatPlaceNameTitleCase,
  dedupeParentheticalName,
} from '../services/realtimeRouting';

export const JAKARTA_STATIONS: StationStop[] = [
  {
    id: 'stn-bekasi',
    name: 'Stn. Bekasi',
    type: 'KRL',
    coordinates: [-6.23615, 106.99945],
    address: 'Jl. Ir. H. Juanda, Marga Mulya, Bekasi Utara (KRL Cikarang Line)',
    nextArrival: '3 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'stn-kranji',
    name: 'Stn. Kranji',
    type: 'KRL',
    coordinates: [-6.22435, 106.97935],
    address: 'Kranji, Bekasi Barat, Kota Bekasi (KRL Cikarang Line)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-cakung',
    name: 'Stn. Cakung',
    type: 'KRL',
    coordinates: [-6.21930, 106.95245],
    address: 'Jl. Stasiun Cakung, Pulogebang, Jakarta Timur (KRL Cikarang Line)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-klender-baru',
    name: 'Stn. Klender Baru',
    type: 'KRL',
    coordinates: [-6.21755, 106.93985],
    address: 'Jl. I Gusti Ngurah Rai, Pondok Kopi, Jakarta Timur (KRL Cikarang Line)',
    nextArrival: '4 mnt',
    crowdLevel: 'Lengang',
  },
  {
    id: 'stn-buaran',
    name: 'Stn. Buaran',
    type: 'Terpadu',
    coordinates: [-6.21565, 106.92320],
    address: 'Jl. I Gusti Ngurah Rai, Jatinegara, Cakung (KRL Cikarang Line & Koridor 11)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-klender',
    name: 'Stn. Klender / Halte Flyover Klender',
    type: 'Terpadu',
    coordinates: [-6.21355, 106.89918],
    address: 'Jl. I Gusti Ngurah Rai, Klender, Jakarta Timur (KRL Cikarang Line & Koridor 11)',
    nextArrival: '2 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-flyover-cipinang',
    name: 'Halte Flyover Cipinang',
    type: 'TransJakarta',
    coordinates: [-6.21435, 106.88255],
    address: 'Jl. Bekasi Timur Raya, Cipinang, Jakarta Timur (Koridor 11)',
    nextArrival: '2 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-jatinegara',
    name: 'Stn. Jatinegara',
    type: 'Terpadu',
    coordinates: [-6.21515, 106.87025],
    address: 'Jl. Bekasi Barat Raya, Jatinegara, Jakarta Timur (KRL Cikarang Line & Koridor 11)',
    nextArrival: '2 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'stn-kampung-melayu',
    name: 'Halte Kampung Melayu',
    type: 'Terpadu',
    coordinates: [-6.22425, 106.86685],
    address: 'Terminal Kampung Melayu, Jatinegara, Jakarta Timur (Koridor 11, 5C, 7, JAK-106)',
    nextArrival: '1 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'stn-pahlawan-revolusi',
    name: 'Jl. Pahlawan Revolusi (Pondok Bambu)',
    type: 'TransJakarta',
    coordinates: [-6.22850, 106.89695],
    address: 'Jl. Pahlawan Revolusi, Pondok Bambu, Duren Sawit, Jakarta Timur',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-pulo-gebang',
    name: 'Terminal Pulo Gebang',
    type: 'TransJakarta',
    coordinates: [-6.21382, 106.95222],
    address: 'Jl. Sejajar Tol Sisi Timur, Cakung, Jakarta Timur (Koridor 11)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-kelapa-gading',
    name: 'Kelapa Gading Boulevard',
    type: 'TransJakarta',
    coordinates: [-6.15782, 106.90552],
    address: 'Jl. Boulevard Raya & Jl. Raya Kelapa Nias, Kelapa Gading',
    nextArrival: '5 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-manggarai',
    name: 'Stn. Manggarai',
    type: 'KRL',
    coordinates: [-6.20992, 106.85022],
    address: 'Manggarai, Tebet, Jakarta Selatan (Stasiun Sentral KRL)',
    nextArrival: '1 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'stn-sudirman',
    name: 'Stn. Sudirman',
    type: 'KRL',
    coordinates: [-6.20242, 106.82342],
    address: 'Jl. Kendal No.1, Menteng, Jakarta Pusat (KRL Cikarang Line)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-bni-city',
    name: 'Stn. BNI City',
    type: 'Terpadu',
    coordinates: [-6.20182, 106.81952],
    address: 'Kawasan Integrasi Dukuh Atas, Jakarta Pusat',
    nextArrival: '2 mnt',
    crowdLevel: 'Lengang',
  },
  {
    id: 'stn-karet',
    name: 'Karet Sudirman',
    type: 'TransJakarta',
    coordinates: [-6.21242, 106.82012],
    address: 'Jl. Jenderal Sudirman Kav. 29, Jakarta Pusat',
    nextArrival: 'Tiba',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-bundaran-hi',
    name: 'Stn. Bundaran HI',
    type: 'Terpadu',
    coordinates: [-6.19312, 106.82300],
    address: 'Jl. MH Thamrin, Menteng, Jakarta Pusat (MRT & Koridor 1)',
    nextArrival: '2 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-blok-m',
    name: 'Blok M',
    type: 'Terpadu',
    coordinates: [-6.24350, 106.80160],
    address: 'Jl. Sultan Hasanuddin, Kebayoran Baru, Jakarta Selatan',
    nextArrival: '2 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-senayan',
    name: 'Senayan Mastercard',
    type: 'MRT',
    coordinates: [-6.22665, 106.80255],
    address: 'Jl. Jenderal Sudirman, Senayan, Jakarta Pusat',
    nextArrival: '3 mnt',
    crowdLevel: 'Lengang',
  },
  {
    id: 'stn-kuningan',
    name: 'Kuningan',
    type: 'TransJakarta',
    coordinates: [-6.22972, 106.82952],
    address: 'Jl. HR Rasuna Said, Kuningan, Jakarta Selatan',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-monas',
    name: 'Halte Monas',
    type: 'TransJakarta',
    coordinates: [-6.17635, 106.82290],
    address: 'Jl. Medan Merdeka Barat, Gambir, Jakarta Pusat (Koridor 1 & 5C)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-harmoni',
    name: 'Halte Harmoni',
    type: 'TransJakarta',
    coordinates: [-6.16562, 106.82042],
    address: 'Jl. Hayam Wuruk, Gambir, Jakarta Pusat',
    nextArrival: '4 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'stn-kota-tua',
    name: 'Kota Tua',
    type: 'Terpadu',
    coordinates: [-6.13762, 106.81462],
    address: 'Taman Fatahillah & Stn. Jakarta Kota, Jakarta Barat',
    nextArrival: '6 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-tanah-abang',
    name: 'Stn. Tanah Abang',
    type: 'KRL',
    coordinates: [-6.18572, 106.81082],
    address: 'Kp. Bali, Tanah Abang, Jakarta Pusat',
    nextArrival: '3 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'hte-matraman-baru',
    name: 'Halte Matraman Baru',
    type: 'TransJakarta',
    coordinates: [-6.21280, 106.86035],
    address: 'Jl. Matraman Raya, Matraman, Jakarta Timur (Koridor 5 & 5C)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-salemba-carolus',
    name: 'Halte Salemba Carolus',
    type: 'TransJakarta',
    coordinates: [-6.19790, 106.85225],
    address: 'Jl. Salemba Raya, Senen, Jakarta Pusat (Koridor 5 & 5C)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-pal-putih',
    name: 'Halte Pal Putih',
    type: 'TransJakarta',
    coordinates: [-6.18280, 106.84420],
    address: 'Jl. Kramat Raya, Senen, Jakarta Pusat (Koridor 5 & 5C)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-senen-sentral',
    name: 'Halte Senen Sentral',
    type: 'Terpadu',
    coordinates: [-6.17720, 106.84145],
    address: 'Simpang Lima Senen, Jakarta Pusat (Koridor 2, 5, 5C & Stn. Pasar Senen)',
    nextArrival: '2 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'hte-kwitang',
    name: 'Halte Kwitang',
    type: 'TransJakarta',
    coordinates: [-6.18030, 106.83710],
    address: 'Jl. Prajurit KKO Usman & Harun, Kwitang (Koridor 2 & 5C)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-balai-kota',
    name: 'Halte Balai Kota',
    type: 'TransJakarta',
    coordinates: [-6.18115, 106.82780],
    address: 'Jl. Medan Merdeka Selatan, Gambir, Jakarta Pusat (Koridor 2 & 5C)',
    nextArrival: '2 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-sarinah',
    name: 'Halte M.H. Thamrin (Sarinah)',
    type: 'TransJakarta',
    coordinates: [-6.18735, 106.82295],
    address: 'Jl. M.H. Thamrin, Menteng, Jakarta Pusat (Koridor 1)',
    nextArrival: '2 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-tosari',
    name: 'Halte Tosari',
    type: 'TransJakarta',
    coordinates: [-6.19725, 106.82295],
    address: 'Jl. Jenderal Sudirman, Menteng, Jakarta Pusat (Koridor 1)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-dukuh-atas',
    name: 'Halte Dukuh Atas 1',
    type: 'Terpadu',
    coordinates: [-6.20242, 106.82290],
    address: 'Jl. Jenderal Sudirman, Dukuh Atas (Koridor 1, MRT & KRL)',
    nextArrival: '2 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'hte-setiabudi',
    name: 'Halte Setiabudi',
    type: 'TransJakarta',
    coordinates: [-6.20880, 106.82155],
    address: 'Jl. Jenderal Sudirman, Setiabudi, Jakarta Selatan (Koridor 1 & MRT)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-bendungan-hilir',
    name: 'Halte Bendungan Hilir',
    type: 'Terpadu',
    coordinates: [-6.21550, 106.81650],
    address: 'Jl. Jenderal Sudirman, Tanah Abang, Jakarta Pusat (Koridor 1, 9 & MRT)',
    nextArrival: '2 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'hte-polda-metro',
    name: 'Halte Polda Metro Jaya',
    type: 'TransJakarta',
    coordinates: [-6.21880, 106.81180],
    address: 'Jl. Jenderal Sudirman, Kebayoran Baru (Koridor 1)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-gbk',
    name: 'Halte Gelora Bung Karno',
    type: 'TransJakarta',
    coordinates: [-6.22250, 106.80650],
    address: 'Jl. Jenderal Sudirman, Senayan (Koridor 1 & MRT Istora)',
    nextArrival: '2 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-asean',
    name: 'Halte Kejaksaan Agung / CSW ASEAN',
    type: 'Terpadu',
    coordinates: [-6.23920, 106.79840],
    address: 'Simpang CSW Jl. Sisingamangaraja, Kebayoran Baru (Koridor 1, 13 & MRT ASEAN)',
    nextArrival: '2 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-sawah-besar',
    name: 'Halte Sawah Besar',
    type: 'TransJakarta',
    coordinates: [-6.15920, 106.81910],
    address: 'Jl. Hayam Wuruk, Sawah Besar, Jakarta Pusat (Koridor 1)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-mangga-besar',
    name: 'Halte Mangga Besar',
    type: 'TransJakarta',
    coordinates: [-6.15180, 106.81720],
    address: 'Jl. Hayam Wuruk, Taman Sari, Jakarta Barat (Koridor 1)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-glodok',
    name: 'Halte Glodok',
    type: 'TransJakarta',
    coordinates: [-6.14360, 106.81520],
    address: 'Jl. Hayam Wuruk, Glodok, Jakarta Barat (Koridor 1)',
    nextArrival: '3 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'hte-cawang-bnn',
    name: 'Halte Cawang Sentral (BNN)',
    type: 'Terpadu',
    coordinates: [-6.24325, 106.86715],
    address: 'Jl. MT Haryono, Cawang, Jakarta Timur (Koridor 7, 9, 5C & LRT)',
    nextArrival: '2 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'hte-kampung-rambutan',
    name: 'Halte Kampung Rambutan',
    type: 'Terpadu',
    coordinates: [-6.30935, 106.88245],
    address: 'Terminal Kampung Rambutan, Ciracas, Jakarta Timur (Koridor 7 & LRT)',
    nextArrival: '3 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'stn-tebet',
    name: 'Stn. Tebet',
    type: 'KRL',
    coordinates: [-6.22610, 106.85830],
    address: 'Jl. Tebet Raya, Jakarta Selatan (KRL Bogor Line)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'stn-lebak-bulus',
    name: 'Stn. MRT Lebak Bulus Grab',
    type: 'MRT',
    coordinates: [-6.28920, 106.77450],
    address: 'Jl. RA Kartini, Lebak Bulus, Jakarta Selatan (MRT Lin Utara–Selatan)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-pasar-enjo',
    name: 'Halte Pasar Enjo',
    type: 'TransJakarta',
    coordinates: [-6.21490, 106.87720],
    address: 'Jl. Bekasi Timur Raya, Cipinang, Jakarta Timur (Koridor 11)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-pondok-bambu',
    name: 'Titik Henti Pondok Bambu (JAK-106)',
    type: 'JakLingko',
    coordinates: [-6.22120, 106.89810],
    address: 'Jl. Pahlawan Revolusi, Pondok Bambu, Duren Sawit (JAK-106 & JAK-35)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'jak-duren-sawit',
    name: 'Duren Sawit / Buaran Timur (JAK-02)',
    type: 'JakLingko',
    coordinates: [-6.23140, 106.91250],
    address: 'Jl. Kolonel Sugiono, Duren Sawit, Jakarta Timur (Mikrotrans JAK-02 & JAK-85)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'jak-rawamangun',
    name: 'Terminal Rawamangun (JAK-35 / JAK-41)',
    type: 'JakLingko',
    coordinates: [-6.19720, 106.88910],
    address: 'Jl. Pegambiran, Rawamangun, Pulo Gadung (JAK-35, JAK-41 & Koridor 4)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'jak-cililitan',
    name: 'PGC Cililitan (JAK-75)',
    type: 'JakLingko',
    coordinates: [-6.26180, 106.86620],
    address: 'Jl. Mayjen Sutoyo, Cililitan, Kramat Jati (JAK-75 & Koridor 5C/7/10)',
    nextArrival: '2 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'lrt-dukuh-atas',
    name: 'Stn. LRT Dukuh Atas',
    type: 'LRT',
    coordinates: [-6.20440, 106.82450],
    address: 'Jl. Setiabudi Tengah, Dukuh Atas (LRT Jabodebek Lin Cibubur & Bekasi)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'lrt-kuningan',
    name: 'Stn. LRT Kuningan',
    type: 'LRT',
    coordinates: [-6.22860, 106.83300],
    address: 'Jl. HR Rasuna Said, Kuningan, Jakarta Selatan (LRT Jabodebek)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'lrt-pancoran',
    name: 'Stn. LRT Pancoran',
    type: 'LRT',
    coordinates: [-6.24220, 106.83840],
    address: 'Jl. MT Haryono, Pancoran, Jakarta Selatan (LRT Jabodebek & Koridor 9)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'lrt-cawang',
    name: 'Stn. LRT Cawang',
    type: 'LRT',
    coordinates: [-6.24570, 106.87120],
    address: 'Jl. MT Haryono, Cawang, Jakarta Timur (Simpul LRT Cibubur & Bekasi)',
    nextArrival: '2 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'lrt-halim',
    name: 'Stn. LRT Halim',
    type: 'LRT',
    coordinates: [-6.24540, 106.88950],
    address: 'Jl. Tol Jakarta–Cikampek KM 0, Halim (LRT Jabodebek & Whoosh)',
    nextArrival: '5 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'lrt-taman-mini',
    name: 'Stn. LRT Taman Mini',
    type: 'LRT',
    coordinates: [-6.29230, 106.88560],
    address: 'Jl. Taman Mini I, Pinang Ranti, Jakarta Timur (LRT Jabodebek Lin Cibubur)',
    nextArrival: '5 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'lrt-harjamukti',
    name: 'Stn. LRT Harjamukti',
    type: 'LRT',
    coordinates: [-6.37380, 106.89620],
    address: 'Cibubur, Cimanggis, Kota Depok (Terminal Awal LRT Jabodebek Lin Cibubur)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'lrt-jatimulya',
    name: 'Stn. LRT Jatimulya',
    type: 'LRT',
    coordinates: [-6.25910, 107.01850],
    address: 'Jatimulya, Tambun Selatan, Bekasi (Terminal Awal LRT Jabodebek Lin Bekasi)',
    nextArrival: '5 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-ancol',
    name: 'Halte Ancol',
    type: 'TransJakarta',
    coordinates: [-6.12590, 106.83640],
    address: 'Jl. Lodan Raya, Ancol, Pademangan, Jakarta Utara (Koridor 5)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-pademangan',
    name: 'Halte Pademangan',
    type: 'TransJakarta',
    coordinates: [-6.13550, 106.83580],
    address: 'Jl. Gunung Sahari Raya, Pademangan, Jakarta Utara (Koridor 5)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-gunung-sahari',
    name: 'Halte Gunung Sahari',
    type: 'TransJakarta',
    coordinates: [-6.14360, 106.83610],
    address: 'Jl. Gunung Sahari Raya, Sawah Besar, Jakarta Pusat (Koridor 5 & 12)',
    nextArrival: '3 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'hte-jembatan-merah',
    name: 'Halte Jembatan Merah',
    type: 'TransJakarta',
    coordinates: [-6.15080, 106.83660],
    address: 'Jl. Gunung Sahari Raya, Kemayoran, Jakarta Pusat (Koridor 5 & 12)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-pasar-baru-timur',
    name: 'Halte Pasar Baru Timur',
    type: 'TransJakarta',
    coordinates: [-6.16180, 106.83750],
    address: 'Jl. Gunung Sahari Raya, Pasar Baru, Jakarta Pusat (Koridor 5)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-budi-utomo',
    name: 'Halte Budi Utomo',
    type: 'TransJakarta',
    coordinates: [-6.16840, 106.83900],
    address: 'Jl. Gunung Sahari Raya / Jl. Budi Utomo, Jakarta Pusat (Koridor 5)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-kramat-jati',
    name: 'Halte Kramat Jati',
    type: 'TransJakarta',
    coordinates: [-6.27180, 106.86780],
    address: 'Jl. Raya Bogor, Kramat Jati, Jakarta Timur (Koridor 7)',
    nextArrival: '3 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'hte-pasar-induk',
    name: 'Halte Pasar Induk',
    type: 'TransJakarta',
    coordinates: [-6.29080, 106.87320],
    address: 'Jl. Raya Bogor, Pasar Induk Kramat Jati, Jakarta Timur (Koridor 7)',
    nextArrival: '4 mnt',
    crowdLevel: 'Padat',
  },
  {
    id: 'hte-tanah-merdeka',
    name: 'Halte Tanah Merdeka',
    type: 'TransJakarta',
    coordinates: [-6.30290, 106.87940],
    address: 'Jl. TB Simatupang / Tanah Merdeka, Ciracas, Jakarta Timur (Koridor 7)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-walikota-jaktim',
    name: 'Halte Walikota Jakarta Timur',
    type: 'TransJakarta',
    coordinates: [-6.21240, 106.94420],
    address: 'Jl. Dr. Sumarno, Penggilingan, Cakung, Jakarta Timur (Koridor 11)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-penggilingan',
    name: 'Halte Penggilingan',
    type: 'TransJakarta',
    coordinates: [-6.21160, 106.93550],
    address: 'Jl. Penggilingan, Cakung, Jakarta Timur (Koridor 11)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-perumnas-klender',
    name: 'Halte Perumnas Klender',
    type: 'TransJakarta',
    coordinates: [-6.21480, 106.92960],
    address: 'Jl. I Gusti Ngurah Rai, Malaka Sari, Duren Sawit (Koridor 11)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'hte-radin-inten',
    name: 'Halte Flyover Radin Inten',
    type: 'TransJakarta',
    coordinates: [-6.21550, 106.91750],
    address: 'Jl. I Gusti Ngurah Rai, Klender, Duren Sawit (Koridor 11)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'jak-terminal-klender',
    name: 'Terminal Klender',
    type: 'JakLingko',
    coordinates: [-6.21420, 106.90650],
    address: 'Jl. Bekasi Timur Raya, Klender, Jakarta Timur (JAK-106 & JAK-34)',
    nextArrival: '2 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'jak-rusun-cipinang-muara',
    name: 'Rusun Cipinang Muara',
    type: 'JakLingko',
    coordinates: [-6.22480, 106.88560],
    address: 'Jl. Cipinang Muara Raya, Jatinegara, Jakarta Timur (JAK-105)',
    nextArrival: '3 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'jak-tongtek',
    name: 'Tongtek (Bukit Duri)',
    type: 'JakLingko',
    coordinates: [-6.21880, 106.85480],
    address: 'Jl. Bukit Duri Tanjakan, Tebet, Jakarta Selatan (JAK-43B)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'jak-pondok-indah',
    name: 'Pondok Indah (JAK-102)',
    type: 'JakLingko',
    coordinates: [-6.26540, 106.78380],
    address: 'Jl. Metro Pondok Indah, Kebayoran Lama, Jakarta Selatan (JAK-102)',
    nextArrival: '4 mnt',
    crowdLevel: 'Normal',
  },
  {
    id: 'jak-cibubur',
    name: 'Cibubur Junction (JAK-50)',
    type: 'JakLingko',
    coordinates: [-6.37120, 106.89350],
    address: 'Jl. Jambore, Cibubur, Ciracas, Jakarta Timur (JAK-50)',
    nextArrival: '5 mnt',
    crowdLevel: 'Normal',
  },
];

/**
 * Ordered Station Graphs for Direct Same-Line Routing (Anti-Hallucination & Zero Nonsense Transits)
 */
interface OrderedCorridorNode {
  name: string;
  coordinates: [number, number];
  keywords: string[];
}

export const KRL_CIKARANG_LINE_STATIONS: OrderedCorridorNode[] = [
  {
    name: 'Stn. Cikarang',
    coordinates: [-6.25540, 107.14520],
    keywords: ['cikarang'],
  },
  {
    name: 'Stn. Metland Telaga Murni',
    coordinates: [-6.25620, 107.11800],
    keywords: ['telaga murni', 'metland'],
  },
  {
    name: 'Stn. Cibitung',
    coordinates: [-6.25700, 107.09550],
    keywords: ['cibitung'],
  },
  {
    name: 'Stn. Tambun',
    coordinates: [-6.25880, 107.05620],
    keywords: ['tambun'],
  },
  {
    name: 'Stn. Bekasi Timur',
    coordinates: [-6.24680, 107.01950],
    keywords: ['bekasi timur'],
  },
  {
    name: 'Stn. Bekasi',
    coordinates: [-6.23615, 106.99945],
    keywords: ['stasiun bekasi', 'stn. bekasi', 'stn bekasi', 'bekasi'],
  },
  {
    name: 'Stn. Kranji',
    coordinates: [-6.22435, 106.97935],
    keywords: ['kranji'],
  },
  {
    name: 'Stn. Cakung',
    coordinates: [-6.21930, 106.95245],
    keywords: ['stasiun cakung', 'stn. cakung', 'stn cakung', 'cakung'],
  },
  {
    name: 'Stn. Klender Baru',
    coordinates: [-6.21755, 106.93985],
    keywords: ['klender baru', 'pondok kopi'],
  },
  {
    name: 'Stn. Buaran',
    coordinates: [-6.21565, 106.92320],
    keywords: ['stasiun buaran', 'stn. buaran', 'stn buaran', 'buaran'],
  },
  {
    name: 'Stn. Klender',
    coordinates: [-6.21355, 106.89918],
    keywords: ['stasiun klender', 'stn. klender', 'stn klender', 'klender'],
  },
  {
    name: 'Stn. Jatinegara',
    coordinates: [-6.21515, 106.87015],
    keywords: ['stasiun jatinegara', 'stn. jatinegara', 'stn jatinegara', 'jatinegara'],
  },
  {
    name: 'Stn. Matraman',
    coordinates: [-6.21290, 106.85960],
    keywords: ['stasiun matraman', 'stn. matraman', 'stn matraman'],
  },
  {
    name: 'Stn. Manggarai',
    coordinates: [-6.20992, 106.85022],
    keywords: ['stasiun manggarai', 'stn. manggarai', 'stn manggarai', 'manggarai'],
  },
  {
    name: 'Stn. Sudirman',
    coordinates: [-6.20242, 106.82342],
    keywords: ['stasiun sudirman', 'stn. sudirman', 'stn sudirman', 'sudirman'],
  },
  {
    name: 'Stn. BNI City',
    coordinates: [-6.20182, 106.81952],
    keywords: ['bni city'],
  },
  {
    name: 'Stn. Karet',
    coordinates: [-6.20090, 106.81580],
    keywords: ['stasiun karet', 'stn. karet', 'stn karet'],
  },
  {
    name: 'Stn. Tanah Abang',
    coordinates: [-6.18572, 106.81082],
    keywords: ['tanah abang'],
  },
  {
    name: 'Stn. Duri',
    coordinates: [-6.15530, 106.80120],
    keywords: ['stasiun duri', 'stn. duri', 'stn duri'],
  },
  {
    name: 'Stn. Angke',
    coordinates: [-6.14470, 106.80070],
    keywords: ['angke'],
  },
  {
    name: 'Stn. Kampung Bandan',
    coordinates: [-6.13290, 106.82840],
    keywords: ['kampung bandan'],
  },
];

export const KRL_BOGOR_LINE_STATIONS: OrderedCorridorNode[] = [
  {
    name: 'Stn. Jakarta Kota',
    coordinates: [-6.13762, 106.81462],
    keywords: ['stasiun jakarta kota', 'stn. jakarta kota', 'jakarta kota'],
  },
  {
    name: 'Stn. Jayakarta',
    coordinates: [-6.14130, 106.82310],
    keywords: ['jayakarta'],
  },
  {
    name: 'Stn. Mangga Besar',
    coordinates: [-6.14980, 106.82680],
    keywords: ['stasiun mangga besar', 'stn. mangga besar'],
  },
  {
    name: 'Stn. Sawah Besar',
    coordinates: [-6.16060, 106.82770],
    keywords: ['stasiun sawah besar', 'stn. sawah besar'],
  },
  {
    name: 'Stn. Juanda',
    coordinates: [-6.16670, 106.83040],
    keywords: ['stasiun juanda', 'stn. juanda', 'juanda'],
  },
  {
    name: 'Stn. Gondangdia',
    coordinates: [-6.18600, 106.83260],
    keywords: ['gondangdia'],
  },
  {
    name: 'Stn. Cikini',
    coordinates: [-6.19850, 106.84120],
    keywords: ['cikini'],
  },
  {
    name: 'Stn. Manggarai',
    coordinates: [-6.20992, 106.85022],
    keywords: ['stasiun manggarai', 'stn. manggarai', 'manggarai'],
  },
  {
    name: 'Stn. Tebet',
    coordinates: [-6.22610, 106.85830],
    keywords: ['tebet'],
  },
  {
    name: 'Stn. Cawang',
    coordinates: [-6.24260, 106.85880],
    keywords: ['cawang'],
  },
  {
    name: 'Stn. Duren Kalibata',
    coordinates: [-6.25540, 106.85510],
    keywords: ['kalibata', 'duren kalibata'],
  },
  {
    name: 'Stn. Pasar Minggu',
    coordinates: [-6.28420, 106.84470],
    keywords: ['pasar minggu'],
  },
  {
    name: 'Stn. Tanjung Barat',
    coordinates: [-6.30610, 106.83880],
    keywords: ['tanjung barat'],
  },
  {
    name: 'Stn. Lenteng Agung',
    coordinates: [-6.33080, 106.83490],
    keywords: ['lenteng agung'],
  },
  {
    name: 'Stn. Universitas Pancasila',
    coordinates: [-6.33920, 106.83420],
    keywords: ['universitas pancasila', 'pancasila'],
  },
  {
    name: 'Stn. Universitas Indonesia',
    coordinates: [-6.36060, 106.83180],
    keywords: ['universitas indonesia', 'stasiun ui', 'stn ui'],
  },
  {
    name: 'Stn. Pondok Cina',
    coordinates: [-6.36900, 106.83220],
    keywords: ['pondok cina'],
  },
  {
    name: 'Stn. Depok Baru',
    coordinates: [-6.39110, 106.82170],
    keywords: ['depok baru'],
  },
  {
    name: 'Stn. Depok',
    coordinates: [-6.40490, 106.81720],
    keywords: ['stasiun depok', 'stn. depok', 'depok'],
  },
  {
    name: 'Stn. Citayam',
    coordinates: [-6.44460, 106.80240],
    keywords: ['citayam'],
  },
  {
    name: 'Stn. Bojong Gede',
    coordinates: [-6.49320, 106.79490],
    keywords: ['bojong gede'],
  },
  {
    name: 'Stn. Cilebut',
    coordinates: [-6.53050, 106.80060],
    keywords: ['cilebut'],
  },
  {
    name: 'Stn. Bogor',
    coordinates: [-6.59560, 106.79040],
    keywords: ['stasiun bogor', 'stn. bogor', 'bogor'],
  },
];

export const MRT_NORTH_SOUTH_STATIONS: OrderedCorridorNode[] = [
  {
    name: 'Stn. MRT Lebak Bulus Grab',
    coordinates: [-6.28920, 106.77450],
    keywords: ['lebak bulus'],
  },
  {
    name: 'Stn. MRT Fatmawati Indomaret',
    coordinates: [-6.29240, 106.79240],
    keywords: ['fatmawati'],
  },
  {
    name: 'Stn. MRT Cipete Raya',
    coordinates: [-6.27820, 106.79730],
    keywords: ['cipete'],
  },
  {
    name: 'Stn. MRT Haji Nawi',
    coordinates: [-6.26670, 106.79730],
    keywords: ['haji nawi'],
  },
  {
    name: 'Stn. MRT Blok A',
    coordinates: [-6.25570, 106.79710],
    keywords: ['blok a'],
  },
  {
    name: 'Stn. MRT Blok M BCA',
    coordinates: [-6.24422, 106.79822],
    keywords: ['stasiun blok m', 'stn. blok m', 'mrt blok m'],
  },
  {
    name: 'Stn. MRT ASEAN',
    coordinates: [-6.23920, 106.79840],
    keywords: ['asean'],
  },
  {
    name: 'Stn. MRT Senayan Mastercard',
    coordinates: [-6.22672, 106.80252],
    keywords: ['senayan'],
  },
  {
    name: 'Stn. MRT Istora Mandiri',
    coordinates: [-6.22220, 106.80700],
    keywords: ['istora'],
  },
  {
    name: 'Stn. MRT Bendungan Hilir',
    coordinates: [-6.21520, 106.81720],
    keywords: ['bendungan hilir', 'benhil'],
  },
  {
    name: 'Stn. MRT Setiabudi Astra',
    coordinates: [-6.20880, 106.82155],
    keywords: ['setiabudi'],
  },
  {
    name: 'Stn. MRT Dukuh Atas BNI',
    coordinates: [-6.20182, 106.82280],
    keywords: ['dukuh atas'],
  },
  {
    name: 'Stn. MRT Bundaran HI',
    coordinates: [-6.19312, 106.82300],
    keywords: ['bundaran hi'],
  },
];

export const LRT_CIBUBUR_STATIONS: OrderedCorridorNode[] = [
  { name: 'Stn. LRT Harjamukti', coordinates: [-6.37380, 106.89620], keywords: ['harjamukti', 'cibubur'] },
  { name: 'Stn. LRT Ciracas', coordinates: [-6.32480, 106.87720], keywords: ['lrt ciracas', 'ciracas'] },
  { name: 'Stn. LRT Kampung Rambutan', coordinates: [-6.30920, 106.88320], keywords: ['lrt kampung rambutan'] },
  { name: 'Stn. LRT Taman Mini', coordinates: [-6.29230, 106.88560], keywords: ['taman mini', 'tmii'] },
  { name: 'Stn. LRT Cawang', coordinates: [-6.24570, 106.87120], keywords: ['lrt cawang'] },
  { name: 'Stn. LRT Cikoko', coordinates: [-6.24350, 106.85860], keywords: ['cikoko'] },
  { name: 'Stn. LRT Pancoran', coordinates: [-6.24220, 106.83840], keywords: ['pancoran'] },
  { name: 'Stn. LRT Kuningan', coordinates: [-6.22860, 106.83300], keywords: ['lrt kuningan'] },
  { name: 'Stn. LRT Rasuna Said', coordinates: [-6.22160, 106.83220], keywords: ['rasuna said'] },
  { name: 'Stn. LRT Setiabudi', coordinates: [-6.20960, 106.82950], keywords: ['lrt setiabudi'] },
  { name: 'Stn. LRT Dukuh Atas', coordinates: [-6.20440, 106.82450], keywords: ['lrt dukuh atas'] },
];

export const LRT_BEKASI_STATIONS: OrderedCorridorNode[] = [
  { name: 'Stn. LRT Jatimulya', coordinates: [-6.25910, 107.01850], keywords: ['jatimulya'] },
  { name: 'Stn. LRT Bekasi Barat', coordinates: [-6.24850, 106.99050], keywords: ['bekasi barat'] },
  { name: 'Stn. LRT Jatibening Baru', coordinates: [-6.25770, 106.94360], keywords: ['jatibening'] },
  { name: 'Stn. LRT Halim', coordinates: [-6.24540, 106.88950], keywords: ['halim'] },
  { name: 'Stn. LRT Cawang', coordinates: [-6.24570, 106.87120], keywords: ['lrt cawang'] },
  { name: 'Stn. LRT Cikoko', coordinates: [-6.24350, 106.85860], keywords: ['cikoko'] },
  { name: 'Stn. LRT Pancoran', coordinates: [-6.24220, 106.83840], keywords: ['pancoran'] },
  { name: 'Stn. LRT Kuningan', coordinates: [-6.22860, 106.83300], keywords: ['lrt kuningan'] },
  { name: 'Stn. LRT Rasuna Said', coordinates: [-6.22160, 106.83220], keywords: ['rasuna said'] },
  { name: 'Stn. LRT Setiabudi', coordinates: [-6.20960, 106.82950], keywords: ['lrt setiabudi'] },
  { name: 'Stn. LRT Dukuh Atas', coordinates: [-6.20440, 106.82450], keywords: ['lrt dukuh atas'] },
];

/**
 * Clean, single-line, unidirectional arterial road & railway polylines.
 * Zero U-turn loops, zero terminal loops, zero side-alley detours.
 */
export const NETWORK_CORRIDORS = {
  // 1. KRL Cikarang Line Direct: Stn. Jatinegara -> Klender -> Buaran -> Klender Baru -> Cakung -> Kranji -> Stn. Bekasi
  krlJatinegaraBekasi: {
    name: 'KRL Commuter Line Cikarang Line (Rute Langsung / Direct: Stn. Jatinegara – Stn. Bekasi)',
    color: '#ef4444',
    mode: 'KRL' as TransportMode,
    coordinates: [
      [-6.21515, 106.87025], // ASAL: Stn. Jatinegara
      [-6.21455, 106.87780],
      [-6.21410, 106.88550], // Stn. Cipinang (Rel Kereta Api)
      [-6.21355, 106.89350],
      [-6.21330, 106.89950], // Stn. Klender
      [-6.21445, 106.91120],
      [-6.21565, 106.92320], // Stn. Buaran
      [-6.21660, 106.93150],
      [-6.21755, 106.93985], // Stn. Klender Baru
      [-6.21850, 106.94620],
      [-6.21930, 106.95245], // Stn. Cakung
      [-6.22060, 106.96020],
      [-6.22210, 106.96880],
      [-6.22435, 106.97935], // Stn. Kranji
      [-6.22820, 106.98660],
      [-6.23250, 106.99320],
      [-6.23615, 106.99945], // TUJUAN: Stn. Bekasi
    ] as [number, number][],
  },

  // 2. Mikrotrans JAK-106 Direct: Stn. Klender / Flyover Klender -> Jl. Pahlawan Revolusi (Pondok Bambu)
  jak106Direct: {
    name: 'Mikrotrans JakLingko JAK-106 (Stn. Klender – Jl. Pahlawan Revolusi – Pondok Bambu)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.21330, 106.89950], // Stn. Klender / Simpang Flyover Klender
      [-6.22120, 106.89810], // Titik Henti Pondok Bambu (Jl. Pahlawan Revolusi)
      [-6.22850, 106.89695], // Jl. Pahlawan Revolusi (Pondok Bambu)
    ] as [number, number][],
  },

  // 2b. Cipinang -> Jl. Pahlawan Revolusi (Koridor 11 transit JAK-106)
  cipinangToPahlawanRevolusi: {
    name: 'Integrasi Koridor 11 & Mikrotrans JAK-106 (Halte Flyover Cipinang – Flyover Klender – Jl. Pahlawan Revolusi)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.21435, 106.88255], // Halte Flyover Cipinang (Jl. Bekasi Timur Raya)
      [-6.21330, 106.89950], // Simpang Flyover Klender / Stn. Klender
      [-6.22850, 106.89695], // Jl. Pahlawan Revolusi (Pondok Bambu)
    ] as [number, number][],
  },

  // 3. TransJakarta Koridor 5C Direct: Halte Kampung Melayu -> Matraman -> Salemba -> Senen -> Balai Kota -> Halte Monas
  tjKoridor5CDirect: {
    name: 'TransJakarta Koridor 5C (Halte Kampung Melayu – Matraman – Salemba – Senen – Halte Monas)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.22425, 106.86685], // ASAL: Halte Kampung Melayu
      [-6.21910, 106.86385], // Jl. Jatinegara Barat / Matraman Raya
      [-6.21280, 106.86035], // Halte Matraman Baru
      [-6.19790, 106.85225], // Jl. Salemba Raya (Carolus)
      [-6.17720, 106.84145], // Simpang Lima Senen
      [-6.18290, 106.83420], // Tugu Tani (Jl. Menteng Raya)
      [-6.18115, 106.82780], // Jl. Medan Merdeka Selatan (Balai Kota)
      [-6.18090, 106.82295], // Patung Kuda
      [-6.17635, 106.82290], // TUJUAN: Halte Monas
    ] as [number, number][],
  },

  // 3b. Cipinang -> Monas (Koridor 11 transit Koridor 5C di Kampung Melayu)
  tjCipinangMonas: {
    name: 'Integrasi Koridor 11 & 5C (Halte Flyover Cipinang – Kp. Melayu – Salemba – Monas)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.21435, 106.88255], // ASAL: Halte Flyover Cipinang
      [-6.21510, 106.87030], // Simpang Jatinegara
      [-6.21950, 106.86790], // Jl. Jatinegara Timur (arah Kp. Melayu)
      [-6.22425, 106.86685], // TRANSIT: Halte Kampung Melayu
      [-6.21910, 106.86385], // Jl. Jatinegara Barat / Matraman Raya
      [-6.21280, 106.86035], // Halte Matraman Baru
      [-6.19790, 106.85225], // Jl. Salemba Raya (Carolus)
      [-6.17720, 106.84145], // Simpang Lima Senen
      [-6.18290, 106.83420], // Tugu Tani (Jl. Menteng Raya)
      [-6.18115, 106.82780], // Jl. Medan Merdeka Selatan (Balai Kota)
      [-6.18090, 106.82295], // Patung Kuda
      [-6.17635, 106.82290], // TUJUAN: Halte Monas
    ] as [number, number][],
  },

  // 4. Cipinang -> Blok M (Koridor 11 -> Kp. Melayu -> Manggarai -> Sudirman -> Blok M)
  tjCipinangBlokM: {
    name: 'Rute Koridor 11 & MRT/Koridor 1 (Halte Flyover Cipinang – Kp. Melayu – Sudirman – Blok M)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.21435, 106.88255], // Halte Flyover Cipinang
      [-6.21510, 106.87030], // Stn. Jatinegara
      [-6.22425, 106.86685], // Halte Kampung Melayu
      [-6.21280, 106.86035], // Matraman
      [-6.20992, 106.85022], // Manggarai
      [-6.20420, 106.83420], // Halimun
      [-6.20242, 106.82342], // Stn. Sudirman / Dukuh Atas
      [-6.21242, 106.82012], // Karet Sudirman
      [-6.22665, 106.80255], // Senayan Mastercard
      [-6.24350, 106.80160], // Blok M
    ] as [number, number][],
  },

  // 5. Jl. Pahlawan Revolusi (Pondok Bambu) -> Stn. Klender -> Jatinegara -> Manggarai -> Stn. Sudirman
  jakPahlawanRevolusi: {
    name: 'Mikrotrans JAK-106 / JAK-35 / M31 & KRL (Jl. Pahlawan Revolusi – Stn. Klender – Stn. Sudirman)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.22850, 106.89695], // Jl. Pahlawan Revolusi (Pondok Bambu)
      [-6.21330, 106.89950], // Stn. Klender / Halte Flyover Klender
      [-6.21435, 106.88255], // Cipinang
      [-6.21515, 106.87025], // Stn. Jatinegara
      [-6.20992, 106.85022], // Stn. Manggarai
      [-6.20242, 106.82342], // Stn. Sudirman
    ] as [number, number][],
  },

  // 6. Koridor 1 Utama: Blok M -> Sudirman -> Thamrin -> Monas -> Harmoni -> Kota Tua
  tjKoridor1: {
    name: 'TransJakarta Koridor 1 (Blok M – Sudirman – Thamrin – Monas – Kota Tua)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.24350, 106.80160], // Blok M
      [-6.22665, 106.80255], // Senayan
      [-6.21242, 106.82012], // Karet Sudirman
      [-6.20242, 106.82290], // Dukuh Atas 1
      [-6.19312, 106.82300], // Bundaran HI
      [-6.17635, 106.82290], // Halte Monas
      [-6.16562, 106.82042], // Halte Harmoni
      [-6.13762, 106.81462], // Kota Tua
    ] as [number, number][],
  },

  // 7. KRL Cikarang Line (Barat): Stn. Jatinegara -> Stn. Manggarai -> Stn. Sudirman
  krlCikarangLine: {
    name: 'KRL Commuter Line Cikarang/Bekasi (Stn. Jatinegara – Stn. Manggarai – Stn. Sudirman)',
    color: '#ef4444',
    mode: 'KRL' as TransportMode,
    coordinates: [
      [-6.21515, 106.87025], // Stn. Jatinegara
      [-6.21410, 106.86380], // Rel Jatinegara
      [-6.21290, 106.85960], // Stn. Matraman
      [-6.20992, 106.85022], // Stn. Manggarai
      [-6.20680, 106.84250], // Rel Sultan Agung
      [-6.20420, 106.83420], // Rel Halimun
      [-6.20280, 106.82850], // Rel Dukuh Atas
      [-6.20242, 106.82342], // Stn. Sudirman
    ] as [number, number][],
  },

  // 8. MRT Jakarta Lin Utara-Selatan: Blok M -> Bundaran HI
  mrtJakarta: {
    name: 'MRT Jakarta Lin Utara–Selatan (Blok M BCA – Senayan – Dukuh Atas BNI – Bundaran HI)',
    color: '#1d4ed8',
    mode: 'MRT' as TransportMode,
    coordinates: [
      [-6.24350, 106.80160],
      [-6.23920, 106.79840],
      [-6.23210, 106.80015],
      [-6.22665, 106.80255],
      [-6.22220, 106.80700],
      [-6.21880, 106.81180],
      [-6.21520, 106.81720],
      [-6.21242, 106.82012],
      [-6.20880, 106.82155],
      [-6.20182, 106.82280],
      [-6.19312, 106.82300],
    ] as [number, number][],
  },

  // 9. LRT Jabodebek Lin Cibubur: Harjamukti -> Dukuh Atas
  lrtCibuburLine: {
    name: 'LRT Jabodebek Lin Cibubur (Stn. LRT Harjamukti – Cawang – Dukuh Atas)',
    color: '#9333ea',
    mode: 'LRT' as TransportMode,
    coordinates: LRT_CIBUBUR_STATIONS.map((s) => s.coordinates),
  },

  // 10. LRT Jabodebek Lin Bekasi: Jatimulya -> Dukuh Atas
  lrtBekasiLine: {
    name: 'LRT Jabodebek Lin Bekasi (Stn. LRT Jatimulya – Halim – Cawang – Dukuh Atas)',
    color: '#9333ea',
    mode: 'LRT' as TransportMode,
    coordinates: LRT_BEKASI_STATIONS.map((s) => s.coordinates),
  },

  // 11. JakLingko JAK-02: Halte Kampung Melayu -> Duren Sawit
  jak02DurenSawit: {
    name: 'Mikrotrans JakLingko JAK-02 (Halte Kampung Melayu – Cipinang Muara – Duren Sawit)',
    color: '#0d9488',
    mode: 'JakLingko' as TransportMode,
    coordinates: [
      [-6.22425, 106.86685],
      [-6.22680, 106.88520],
      [-6.22850, 106.89695],
      [-6.23140, 106.91250],
    ] as [number, number][],
  },

  // 12. JakLingko JAK-34: Rawamangun -> Klender
  jak34RawamangunKlender: {
    name: 'Mikrotrans JakLingko JAK-34 (Terminal Rawamangun – Velodrome – Stn. Klender – Terminal Klender)',
    color: '#0d9488',
    mode: 'JakLingko' as TransportMode,
    coordinates: [
      [-6.19720, 106.88910],
      [-6.19950, 106.89380],
      [-6.20540, 106.89820],
      [-6.21355, 106.89918],
      [-6.21420, 106.90650],
    ] as [number, number][],
  },

  // 13. TransJakarta Koridor 5: Kampung Melayu -> Matraman -> Salemba -> Senen -> Gunung Sahari -> Ancol
  tjKoridor5: {
    name: 'TransJakarta Koridor 5 (Kampung Melayu – Matraman – Salemba – Senen – Ancol)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.22425, 106.86685],
      [-6.21850, 106.86340],
      [-6.21280, 106.86035],
      [-6.19790, 106.85225],
      [-6.18280, 106.84420],
      [-6.17720, 106.84145],
      [-6.16840, 106.83900],
      [-6.16180, 106.83750],
      [-6.15080, 106.83660],
      [-6.14360, 106.83610],
      [-6.13550, 106.83580],
      [-6.12590, 106.83640],
    ] as [number, number][],
  },

  // 14. TransJakarta Koridor 7: Kampung Melayu -> Cawang BNN -> PGC -> Kampung Rambutan
  tjKoridor7: {
    name: 'TransJakarta Koridor 7 (Kampung Melayu – Cawang BNN – PGC – Kampung Rambutan)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.22425, 106.86685],
      [-6.23340, 106.86700],
      [-6.24325, 106.86715],
      [-6.26180, 106.86620],
      [-6.27180, 106.86780],
      [-6.29080, 106.87320],
      [-6.30290, 106.87940],
      [-6.30935, 106.88245],
    ] as [number, number][],
  },

  // 15. TransJakarta Koridor 11: Pulo Gebang -> Klender -> Jatinegara -> Kampung Melayu
  tjKoridor11: {
    name: 'TransJakarta Koridor 11 (Terminal Pulo Gebang – Klender – Stn. Jatinegara – Kampung Melayu)',
    color: '#f97316',
    mode: 'TransJakarta' as TransportMode,
    coordinates: [
      [-6.21382, 106.95222],
      [-6.21240, 106.94420],
      [-6.21160, 106.93550],
      [-6.21480, 106.92960],
      [-6.21550, 106.91750],
      [-6.21355, 106.89918],
      [-6.21435, 106.88255],
      [-6.21490, 106.87720],
      [-6.21515, 106.87025],
      [-6.22425, 106.86685],
    ] as [number, number][],
  },

  // 16. JakLingko JAK-105: Stn. Tebet -> Kampung Melayu -> Rusun Cipinang Muara
  jak105TebetCipinangMuara: {
    name: 'Mikrotrans JakLingko JAK-105 (Stn. Tebet – Kampung Melayu – Rusun Cipinang Muara)',
    color: '#0d9488',
    mode: 'JakLingko' as TransportMode,
    coordinates: [
      [-6.22610, 106.85830],
      [-6.22490, 106.86220],
      [-6.22425, 106.86685],
      [-6.22520, 106.87680],
      [-6.22480, 106.88560],
    ] as [number, number][],
  },

  // 17. JakLingko JAK-102: Blok M -> Pondok Indah -> Lebak Bulus
  jak102BlokMLebakBulus: {
    name: 'Mikrotrans JakLingko JAK-102 (Blok M – Radio Dalam – Pondok Indah – Lebak Bulus)',
    color: '#0d9488',
    mode: 'JakLingko' as TransportMode,
    coordinates: [
      [-6.24350, 106.80160],
      [-6.24520, 106.79320],
      [-6.25450, 106.78920],
      [-6.26540, 106.78380],
      [-6.28920, 106.77450],
    ] as [number, number][],
  },

  // 18. JakLingko JAK-43B: Tongtek -> Stn. Tebet
  jak43bTongtekTebet: {
    name: 'Mikrotrans JakLingko JAK-43B (Tongtek / Bukit Duri – Tebet Utara – Stn. Tebet)',
    color: '#0d9488',
    mode: 'JakLingko' as TransportMode,
    coordinates: [
      [-6.21880, 106.85480],
      [-6.22240, 106.85120],
      [-6.22710, 106.85340],
      [-6.22610, 106.85830],
    ] as [number, number][],
  },

  // 19. JakLingko JAK-50: Kampung Melayu -> Cawang -> Kramat Jati -> Cibubur
  jak50KampungMelayuCibubur: {
    name: 'Mikrotrans JakLingko JAK-50 (Kampung Melayu – Cawang – Pinang Ranti – Cibubur)',
    color: '#0d9488',
    mode: 'JakLingko' as TransportMode,
    coordinates: [
      [-6.22425, 106.86685],
      [-6.24325, 106.86715],
      [-6.27180, 106.86780],
      [-6.29230, 106.88560],
      [-6.37120, 106.89350],
    ] as [number, number][],
  },
};

export const TJ_KORIDOR_1_STATIONS: OrderedCorridorNode[] = [
  { name: 'Blok M', coordinates: [-6.24350, 106.80160], keywords: ['blok m'] },
  { name: 'Halte Kejaksaan Agung / CSW ASEAN', coordinates: [-6.23920, 106.79840], keywords: ['csw', 'kejaksaan agung', 'asean'] },
  { name: 'Senayan Mastercard', coordinates: [-6.22665, 106.80255], keywords: ['bundaran senayan', 'senayan'] },
  { name: 'Halte Gelora Bung Karno', coordinates: [-6.22250, 106.80650], keywords: ['gelora bung karno', 'gbk'] },
  { name: 'Halte Polda Metro Jaya', coordinates: [-6.21880, 106.81180], keywords: ['polda metro', 'polda'] },
  { name: 'Halte Bendungan Hilir', coordinates: [-6.21550, 106.81650], keywords: ['bendungan hilir', 'benhil'] },
  { name: 'Karet Sudirman', coordinates: [-6.21242, 106.82012], keywords: ['karet sudirman', 'karet'] },
  { name: 'Halte Dukuh Atas 1', coordinates: [-6.20242, 106.82290], keywords: ['dukuh atas 1', 'dukuh atas'] },
  { name: 'Halte Tosari', coordinates: [-6.19725, 106.82295], keywords: ['tosari'] },
  { name: 'Stn. Bundaran HI', coordinates: [-6.19312, 106.82300], keywords: ['bundaran hi'] },
  { name: 'Halte M.H. Thamrin (Sarinah)', coordinates: [-6.18735, 106.82295], keywords: ['sarinah', 'm.h. thamrin', 'thamrin'] },
  { name: 'Halte Monas', coordinates: [-6.17635, 106.82290], keywords: ['monas'] },
  { name: 'Halte Harmoni', coordinates: [-6.16562, 106.82042], keywords: ['harmoni'] },
  { name: 'Halte Sawah Besar', coordinates: [-6.15920, 106.81910], keywords: ['sawah besar'] },
  { name: 'Halte Mangga Besar', coordinates: [-6.15180, 106.81720], keywords: ['mangga besar'] },
  { name: 'Halte Glodok', coordinates: [-6.14360, 106.81520], keywords: ['glodok'] },
  { name: 'Kota Tua', coordinates: [-6.13762, 106.81462], keywords: ['kota tua', 'jakarta kota', 'stasiun kota'] },
];

export const TJ_KORIDOR_5_STATIONS: OrderedCorridorNode[] = [
  { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], keywords: ['kampung melayu'] },
  { name: 'Halte Kebon Pala', coordinates: [-6.21850, 106.86340], keywords: ['kebon pala'] },
  { name: 'Halte Matraman Baru', coordinates: [-6.21280, 106.86035], keywords: ['matraman baru', 'matraman'] },
  { name: 'Halte Salemba Carolus', coordinates: [-6.19790, 106.85225], keywords: ['salemba carolus', 'salemba'] },
  { name: 'Halte Pal Putih', coordinates: [-6.18280, 106.84420], keywords: ['pal putih', 'kramat'] },
  { name: 'Halte Senen Sentral', coordinates: [-6.17720, 106.84145], keywords: ['senen sentral', 'pasar senen', 'senen'] },
  { name: 'Halte Budi Utomo', coordinates: [-6.16840, 106.83900], keywords: ['budi utomo'] },
  { name: 'Halte Pasar Baru Timur', coordinates: [-6.16180, 106.83750], keywords: ['pasar baru timur', 'pasar baru'] },
  { name: 'Halte Jembatan Merah', coordinates: [-6.15080, 106.83660], keywords: ['jembatan merah'] },
  { name: 'Halte Gunung Sahari', coordinates: [-6.14360, 106.83610], keywords: ['gunung sahari'] },
  { name: 'Halte Pademangan', coordinates: [-6.13550, 106.83580], keywords: ['pademangan'] },
  { name: 'Halte Ancol', coordinates: [-6.12590, 106.83640], keywords: ['ancol'] },
];

export const TJ_KORIDOR_5C_STATIONS: OrderedCorridorNode[] = [
  { name: 'PGC Cililitan', coordinates: [-6.26180, 106.86620], keywords: ['pgc', 'cililitan'] },
  { name: 'Halte Cawang Sentral (BNN)', coordinates: [-6.24325, 106.86715], keywords: ['cawang bnn', 'cawang sentral', 'bnn'] },
  { name: 'Halte Bidara Cina', coordinates: [-6.23340, 106.86700], keywords: ['bidara cina'] },
  { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], keywords: ['kampung melayu'] },
  { name: 'Halte Matraman Baru', coordinates: [-6.21280, 106.86035], keywords: ['matraman baru', 'matraman'] },
  { name: 'Halte Salemba Carolus', coordinates: [-6.19790, 106.85225], keywords: ['salemba carolus', 'salemba'] },
  { name: 'Halte Pal Putih', coordinates: [-6.18280, 106.84420], keywords: ['pal putih'] },
  { name: 'Halte Senen Sentral', coordinates: [-6.17720, 106.84145], keywords: ['senen sentral', 'senen'] },
  { name: 'Halte Kwitang', coordinates: [-6.18030, 106.83710], keywords: ['kwitang'] },
  { name: 'Halte Balai Kota', coordinates: [-6.18115, 106.82780], keywords: ['balai kota'] },
  { name: 'Halte Monas', coordinates: [-6.17635, 106.82290], keywords: ['monas', 'gambir'] },
];

export const TJ_KORIDOR_7_STATIONS: OrderedCorridorNode[] = [
  { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], keywords: ['kampung melayu'] },
  { name: 'Halte Bidara Cina', coordinates: [-6.23340, 106.86700], keywords: ['bidara cina'] },
  { name: 'Halte Cawang Sentral (BNN)', coordinates: [-6.24325, 106.86715], keywords: ['cawang bnn', 'cawang sentral', 'bnn'] },
  { name: 'PGC Cililitan', coordinates: [-6.26180, 106.86620], keywords: ['pgc', 'cililitan'] },
  { name: 'Halte Kramat Jati', coordinates: [-6.27180, 106.86780], keywords: ['kramat jati'] },
  { name: 'Halte Pasar Induk', coordinates: [-6.29080, 106.87320], keywords: ['pasar induk'] },
  { name: 'Halte Tanah Merdeka', coordinates: [-6.30290, 106.87940], keywords: ['tanah merdeka'] },
  { name: 'Halte Kampung Rambutan', coordinates: [-6.30935, 106.88245], keywords: ['kampung rambutan', 'rambutan'] },
];

export const TJ_KORIDOR_11_STATIONS: OrderedCorridorNode[] = [
  { name: 'Terminal Pulo Gebang', coordinates: [-6.21382, 106.95222], keywords: ['pulo gebang', 'pulogebang'] },
  { name: 'Halte Walikota Jakarta Timur', coordinates: [-6.21240, 106.94420], keywords: ['walikota jakarta timur'] },
  { name: 'Halte Penggilingan', coordinates: [-6.21160, 106.93550], keywords: ['penggilingan'] },
  { name: 'Halte Perumnas Klender', coordinates: [-6.21480, 106.92960], keywords: ['perumnas klender'] },
  { name: 'Halte Flyover Radin Inten', coordinates: [-6.21550, 106.91750], keywords: ['radin inten'] },
  { name: 'Stn. Buaran', coordinates: [-6.21565, 106.92320], keywords: ['buaran'] },
  { name: 'Stn. Klender / Halte Flyover Klender', coordinates: [-6.21355, 106.89918], keywords: ['flyover klender', 'stn. klender', 'stasiun klender', 'klender'] },
  { name: 'Halte Flyover Cipinang', coordinates: [-6.21435, 106.88255], keywords: ['flyover cipinang', 'cipinang'] },
  { name: 'Halte Pasar Enjo', coordinates: [-6.21490, 106.87720], keywords: ['pasar enjo'] },
  { name: 'Stn. Jatinegara', coordinates: [-6.21515, 106.87025], keywords: ['jatinegara'] },
  { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], keywords: ['kampung melayu'] },
];

export const JAK_106_STATIONS: OrderedCorridorNode[] = [
  { name: 'Terminal Klender', coordinates: [-6.21420, 106.90650], keywords: ['terminal klender'] },
  { name: 'Stn. Klender / Halte Flyover Klender', coordinates: [-6.21355, 106.89918], keywords: ['flyover klender', 'stn. klender', 'stasiun klender', 'klender'] },
  { name: 'Jl. Pahlawan Revolusi (Pondok Bambu)', coordinates: [-6.22850, 106.89695], keywords: ['pahlawan revolusi', 'pondok bambu'] },
  { name: 'Halte Flyover Cipinang', coordinates: [-6.21435, 106.88255], keywords: ['flyover cipinang', 'cipinang'] },
  { name: 'Halte Pasar Enjo', coordinates: [-6.21490, 106.87720], keywords: ['pasar enjo'] },
  { name: 'Stn. Jatinegara', coordinates: [-6.21515, 106.87025], keywords: ['jatinegara'] },
  { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], keywords: ['kampung melayu'] },
];

export const JAK_105_STATIONS: OrderedCorridorNode[] = [
  { name: 'Stn. Tebet', coordinates: [-6.22610, 106.85830], keywords: ['stasiun tebet', 'stn. tebet', 'tebet'] },
  { name: 'Jl. KH Abdullah Syafei (Kampung Melayu Kecil)', coordinates: [-6.22490, 106.86220], keywords: ['abdullah syafei', 'kampung melayu kecil'] },
  { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], keywords: ['kampung melayu'] },
  { name: 'Rusun Cipinang Muara', coordinates: [-6.22480, 106.88560], keywords: ['rusun cipinang muara', 'cipinang muara'] },
];

export const JAK_102_STATIONS: OrderedCorridorNode[] = [
  { name: 'Blok M', coordinates: [-6.24350, 106.80160], keywords: ['blok m'] },
  { name: 'Taman Barito / Kyai Maja', coordinates: [-6.24520, 106.79320], keywords: ['barito', 'kyai maja'] },
  { name: 'Gandaria / Radio Dalam', coordinates: [-6.25450, 106.78920], keywords: ['gandaria', 'radio dalam'] },
  { name: 'Pondok Indah (JAK-102)', coordinates: [-6.26540, 106.78380], keywords: ['pondok indah'] },
  { name: 'Stn. MRT Lebak Bulus Grab', coordinates: [-6.28920, 106.77450], keywords: ['lebak bulus'] },
];

export const JAK_34_STATIONS: OrderedCorridorNode[] = [
  { name: 'Terminal Rawamangun', coordinates: [-6.19720, 106.88910], keywords: ['rawamangun'] },
  { name: 'Velodrome / Jl. Pemuda', coordinates: [-6.19950, 106.89380], keywords: ['velodrome', 'pemuda'] },
  { name: 'Cipinang / Pulogadung', coordinates: [-6.20540, 106.89820], keywords: ['pulogadung', 'pulo gadung'] },
  { name: 'Stn. Klender / Halte Flyover Klender', coordinates: [-6.21355, 106.89918], keywords: ['stn. klender', 'stasiun klender', 'flyover klender'] },
  { name: 'Terminal Klender', coordinates: [-6.21420, 106.90650], keywords: ['terminal klender', 'klender'] },
];

export const JAK_43B_STATIONS: OrderedCorridorNode[] = [
  { name: 'Tongtek (Bukit Duri)', coordinates: [-6.21880, 106.85480], keywords: ['tongtek', 'bukit duri'] },
  { name: 'Jl. Dr. Saharjo / Tebet Utara', coordinates: [-6.22240, 106.85120], keywords: ['saharjo', 'tebet utara'] },
  { name: 'Pasar Tebet Barat', coordinates: [-6.22710, 106.85340], keywords: ['pasar tebet'] },
  { name: 'Stn. Tebet', coordinates: [-6.22610, 106.85830], keywords: ['stasiun tebet', 'stn. tebet', 'tebet'] },
];

export const JAK_02_STATIONS: OrderedCorridorNode[] = [
  { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], keywords: ['kampung melayu'] },
  { name: 'Kebon Nanas / Cipinang Muara', coordinates: [-6.22680, 106.88520], keywords: ['kebon nanas', 'cipinang muara'] },
  { name: 'Jl. Pahlawan Revolusi (Pondok Bambu)', coordinates: [-6.22850, 106.89695], keywords: ['pahlawan revolusi', 'pondok bambu'] },
  { name: 'Duren Sawit / Buaran Timur', coordinates: [-6.23140, 106.91250], keywords: ['duren sawit', 'buaran timur'] },
];

export const JAK_50_STATIONS: OrderedCorridorNode[] = [
  { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], keywords: ['kampung melayu'] },
  { name: 'Halte Cawang Sentral (BNN)', coordinates: [-6.24325, 106.86715], keywords: ['cawang', 'bnn'] },
  { name: 'Halte Kramat Jati', coordinates: [-6.27180, 106.86780], keywords: ['kramat jati'] },
  { name: 'Stn. LRT Taman Mini', coordinates: [-6.29230, 106.88560], keywords: ['taman mini', 'pinang ranti'] },
  { name: 'Cibubur Junction (JAK-50)', coordinates: [-6.37120, 106.89350], keywords: ['cibubur'] },
];

export const KRL_JATINEGARA_BEKASI_DIRECT_STEPS: TransitStep[] = [
  {
    id: 'jbk-step-1',
    stepNumber: 1,
    mode: 'KRL',
    instruction:
      'Naik KRL Commuter Line Cikarang Line (arah Bekasi / Cikarang) LANGSUNG dari Stn. Jatinegara (Tanpa Transit).',
    detail: 'Rute KRL Langsung (Direct) — berada di satu jalur Cikarang Line yang sama',
    durationOrDistance: '2 mnt',
    coordinates: [-6.21515, 106.87015],
    stationName: 'Stn. Jatinegara',
  },
  {
    id: 'jbk-step-2',
    stepNumber: 2,
    mode: 'KRL',
    instruction:
      'Tetap di dalam kereta melewati stasiun antara secara berurutan: Stn. Klender → Stn. Buaran → Stn. Klender Baru → Stn. Cakung → Stn. Kranji.',
    detail: 'Tidak perlu turun atau transit di Cakung maupun stasiun antara lainnya',
    durationOrDistance: '20 mnt (5 stasiun antara)',
    coordinates: [-6.21930, 106.95245],
    stationName: 'Stn. Cakung (Lewat Langsung)',
  },
  {
    id: 'jbk-step-3',
    stepNumber: 3,
    mode: 'KRL',
    instruction:
      'Tiba langsung di Stn. Bekasi, turun di peron dan keluar menuju titik tujuan.',
    detail: 'Perjalanan langsung selesai di stasiun tujuan',
    durationOrDistance: '2 mnt',
    coordinates: [-6.23615, 106.99945],
    stationName: 'Stn. Bekasi',
  },
];

export const JAK106_KLENDER_PAHLAWAN_STEPS: TransitStep[] = [
  {
    id: 'jak106-step-1',
    stepNumber: 1,
    mode: 'JakLingko',
    instruction:
      'Naik Mikrotrans JakLingko JAK-106 (Klender – Kampung Melayu) dari titik tunggu Stn. Klender / Halte Flyover Klender.',
    detail: 'Langsung memasuki koridor Jl. Pahlawan Revolusi arah Pondok Bambu',
    durationOrDistance: '2 mnt',
    coordinates: [-6.21330, 106.89950],
    stationName: 'Stn. Klender / Halte Flyover Klender',
  },
  {
    id: 'jak106-step-2',
    stepNumber: 2,
    mode: 'JakLingko',
    instruction:
      'Menyusuri lurus Jl. Pahlawan Revolusi melewati kawasan Pondok Bambu tanpa perlu transit atau pindah angkutan.',
    detail: 'Rute reguler JAK-106 melayani langsung sepanjang Jl. Pahlawan Revolusi',
    durationOrDistance: '7 mnt',
    coordinates: [-6.22120, 106.89810],
    stationName: 'Titik Henti Pondok Bambu (JAK-106)',
  },
  {
    id: 'jak106-step-3',
    stepNumber: 3,
    mode: 'Jalan Kaki',
    instruction:
      'Turun di titik henti Jl. Pahlawan Revolusi (Pondok Bambu), lanjut jalan kaki 100 meter ke lokasi tujuan.',
    detail: 'Sambungan akhir (Last-Mile) langsung di lokasi tujuan',
    durationOrDistance: '100m · 2 mnt',
    coordinates: [-6.22850, 106.89695],
    stationName: 'Jl. Pahlawan Revolusi (Pondok Bambu)',
  },
];

export const CIPINANG_TO_PAHLAWAN_REVOLUSI_STEPS: TransitStep[] = [
  {
    id: 'cpr-step-1',
    stepNumber: 1,
    mode: 'TransJakarta',
    instruction:
      'Naik TransJakarta Koridor 11 (arah Pulo Gebang) dari Halte Flyover Cipinang menyusuri Jl. Bekasi Timur Raya.',
    detail: 'Langsung menuju timur ke Halte Flyover Klender (2 halte)',
    durationOrDistance: '5 mnt (2 halte)',
    coordinates: [-6.21435, 106.88255],
    stationName: 'Halte Flyover Cipinang',
  },
  {
    id: 'cpr-step-2',
    stepNumber: 2,
    mode: 'JakLingko',
    instruction:
      'Turun di Halte Flyover Klender / Stn. Klender, lalu transit ke Mikrotrans JakLingko JAK-106 arah Pondok Bambu.',
    detail: 'JAK-106 menyusuri langsung Jl. Pahlawan Revolusi tanpa memutar',
    durationOrDistance: '8 mnt',
    coordinates: [-6.21330, 106.89950],
    stationName: 'Stn. Klender / Halte Flyover Klender',
  },
  {
    id: 'cpr-step-3',
    stepNumber: 3,
    mode: 'Jalan Kaki',
    instruction:
      'Turun di titik henti Jl. Pahlawan Revolusi, lanjut Jalan Kaki 150 meter ke lokasi tujuan.',
    detail: 'Sambungan akhir (Last-Mile) langsung ke titik tujuan di Pondok Bambu',
    durationOrDistance: '150m · 3 mnt',
    coordinates: [-6.22850, 106.89695],
    stationName: 'Jl. Pahlawan Revolusi (Pondok Bambu)',
  },
];

export const CIPINANG_TO_BLOK_M_STEPS: TransitStep[] = [
  {
    id: 'cpn-step-1',
    stepNumber: 1,
    mode: 'TransJakarta',
    instruction:
      'Naik TransJakarta Koridor 11 (Pulo Gebang - Kampung Melayu) dari Halte Flyover Cipinang.',
    detail: 'Koridor 11 menyusuri Jl. Bekasi Timur Raya & Stn. Jatinegara 2',
    durationOrDistance: '12 mnt (4 halte)',
    coordinates: [-6.21435, 106.88255],
    stationName: 'Halte Flyover Cipinang',
  },
  {
    id: 'cpn-step-2',
    stepNumber: 2,
    mode: 'TransJakarta',
    instruction: 'Turun di Halte Kampung Melayu (Transit Koridor Utama).',
    detail: 'Pindah peron keberangkatan arah Manggarai / Dukuh Atas',
    durationOrDistance: 'Transit 3 mnt',
    coordinates: [-6.22425, 106.86685],
    stationName: 'Halte Kampung Melayu',
  },
  {
    id: 'cpn-step-3',
    stepNumber: 3,
    mode: 'KRL',
    instruction:
      'Transit naik Koridor 5C/7/9 atau KRL Commuter Line ke arah Manggarai / Sudirman.',
    detail: 'Dari Jatinegara/Manggarai menuju Stn. Sudirman (Kawasan Dukuh Atas)',
    durationOrDistance: '14 mnt',
    coordinates: [-6.20242, 106.82342],
    stationName: 'Stn. Sudirman',
  },
  {
    id: 'cpn-step-4',
    stepNumber: 4,
    mode: 'MRT',
    instruction:
      'Lanjut naik MRT Jakarta atau TransJakarta Koridor 1 (Blok M - Kota) menuju Stasiun/Halte Blok M.',
    detail: 'Dari Dukuh Atas BNI / Karet Sudirman langsung ke Terminal/Stn. Blok M',
    durationOrDistance: '12 mnt (5 stasiun)',
    coordinates: [-6.24350, 106.80160],
    stationName: 'Blok M',
  },
];

export const KORIDOR_5C_DIRECT_STEPS: TransitStep[] = [
  {
    id: 'tj5c-step-1',
    stepNumber: 1,
    mode: 'TransJakarta',
    instruction:
      'Naik TransJakarta Koridor 5C (PGC – Juanda) langsung dari Halte Kampung Melayu.',
    detail: 'Rute langsung Koridor 5C arah Matraman, Senen & Monas tanpa perlu transit koridor lain',
    durationOrDistance: '2 mnt',
    coordinates: [-6.22425, 106.86685],
    stationName: 'Halte Kampung Melayu',
  },
  {
    id: 'tj5c-step-2',
    stepNumber: 2,
    mode: 'TransJakarta',
    instruction:
      'Tetap di dalam bus Koridor 5C melewati Halte Matraman Baru, Salemba Carolus, Pal Putih, Senen Sentral, Kwitang, dan Balai Kota.',
    detail: 'Menyusuri Jl. Matraman Raya, Jl. Salemba Raya & Jl. Medan Merdeka Selatan',
    durationOrDistance: '16 mnt (6 halte)',
    coordinates: [-6.17720, 106.84145],
    stationName: 'Halte Senen Sentral',
  },
  {
    id: 'tj5c-step-3',
    stepNumber: 3,
    mode: 'TransJakarta',
    instruction:
      'Turun tepat di Halte Monas (Jl. Medan Merdeka Barat) dan keluar halte menuju kawasan Monas.',
    detail: 'Tiba langsung di tujuan melalui Koridor 5C',
    durationOrDistance: '2 mnt',
    coordinates: [-6.17635, 106.82290],
    stationName: 'Halte Monas',
  },
];

export const CIPINANG_TO_MONAS_STEPS: TransitStep[] = [
  {
    id: 'mon-step-1',
    stepNumber: 1,
    mode: 'TransJakarta',
    instruction:
      'Naik TransJakarta Koridor 11 (Pulo Gebang - Kampung Melayu) dari Halte Flyover Cipinang.',
    detail: 'Menyusuri Jl. Bekasi Timur Raya & Jl. Jatinegara Timur arah Kampung Melayu',
    durationOrDistance: '12 mnt (4 halte)',
    coordinates: [-6.21435, 106.88255],
    stationName: 'Halte Flyover Cipinang',
  },
  {
    id: 'mon-step-2',
    stepNumber: 2,
    mode: 'TransJakarta',
    instruction: 'Turun dan transit di Halte Kampung Melayu.',
    detail: 'Pindah ke peron keberangkatan TransJakarta Koridor 5C (PGC – Juanda via Monas)',
    durationOrDistance: 'Transit 3 mnt',
    coordinates: [-6.22425, 106.86685],
    stationName: 'Halte Kampung Melayu',
  },
  {
    id: 'mon-step-3',
    stepNumber: 3,
    mode: 'TransJakarta',
    instruction:
      'Naik TransJakarta Koridor 5C via Jl. Matraman Raya, Salemba, Senen, Kwitang & Balai Kota menuju Halte Monas.',
    detail: 'Berhenti tepat di Halte Monas (Jl. Medan Merdeka Barat)',
    durationOrDistance: '22 mnt (7 halte)',
    coordinates: [-6.17635, 106.82290],
    stationName: 'Halte Monas',
  },
];

export const DEFAULT_TRANSIT_STEPS: TransitStep[] = [
  {
    id: 'step-1',
    stepNumber: 1,
    mode: 'MRT',
    instruction: 'Naik MRT Jakarta / TransJakarta Koridor 1 dari Stn./Halte Blok M.',
    detail: 'Menyusuri Jl. Sisingamangaraja & Jl. Jenderal Sudirman',
    durationOrDistance: '12 mnt',
    coordinates: [-6.24422, 106.79822],
    stationName: 'Blok M',
  },
  {
    id: 'step-2',
    stepNumber: 2,
    mode: 'TransJakarta',
    instruction: 'Lewati kawasan integrasi Dukuh Atas / Stn. Bundaran HI.',
    detail: 'Koridor 1 lurus menyusuri Jl. MH Thamrin & Jl. Medan Merdeka Barat',
    durationOrDistance: '10 mnt',
    coordinates: [-6.19312, 106.82300],
    stationName: 'Stn. Bundaran HI',
  },
  {
    id: 'step-3',
    stepNumber: 3,
    mode: 'TransJakarta',
    instruction: 'Lewati Halte Monas & Halte Harmoni Central menuju Jakarta Kota.',
    detail: 'Menyusuri Jl. Hayam Wuruk & Glodok tanpa putar balik',
    durationOrDistance: '20 mnt',
    coordinates: [-6.13762, 106.81462],
    stationName: 'Kota Tua',
  },
];

export const INITIAL_SAVED_ROUTES: TransitRoute[] = ([
  {
    id: 'KRL-BKS',
    mode: 'KRL',
    origin: 'Stn. Jatinegara',
    destination: 'Stn. Bekasi',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('24 Menit', new Date()),
    currentLocation: 'Stn. Manggarai',
    totalDuration: '24 Menit',
    durationMinutes: 24,
    modeCombination: 'KRL Commuter Line Cikarang',
    corridorName: 'KRL Cikarang Line (Rute Langsung / Direct Tanpa Transit)',
    pathCoordinates: NETWORK_CORRIDORS.krlJatinegaraBekasi.coordinates,
    steps: [
      {
        id: 'jbk-step-1',
        stepNumber: 1,
        mode: 'KRL',
        instruction:
          'Naik KRL Commuter Line Cikarang Line (arah Bekasi / Cikarang) LANGSUNG dari Stn. Jatinegara (Tanpa Transit).',
        detail: 'Rute KRL Langsung (Direct) — berada di satu jalur Cikarang Line yang sama',
        durationOrDistance: '2 mnt (Keberangkatan)',
        coordinates: [-6.21515, 106.87015],
        stationName: 'Stn. Jatinegara',
      },
      {
        id: 'jbk-step-2',
        stepNumber: 2,
        mode: 'KRL',
        instruction:
          'Tetap di dalam kereta melewati stasiun antara secara berurutan: Stn. Klender → Stn. Buaran → Stn. Klender Baru → Stn. Cakung → Stn. Kranji.',
        detail: 'Tidak perlu turun atau transit di Cakung maupun stasiun antara lainnya',
        durationOrDistance: '20 mnt (5 stasiun antara)',
        coordinates: [-6.21930, 106.95245],
        stationName: 'Stn. Cakung',
      },
      {
        id: 'jbk-step-3',
        stepNumber: 3,
        mode: 'KRL',
        instruction:
          'Tiba langsung di Stn. Bekasi, turun di peron dan keluar menuju titik tujuan.',
        detail: 'Perjalanan langsung selesai di stasiun tujuan',
        durationOrDistance: '2 mnt (Tiba di Stn. Bekasi)',
        coordinates: [-6.23615, 106.99945],
        stationName: 'Stn. Bekasi',
      },
    ],
    approachStops: [
      { name: 'Stn. Manggarai', coordinates: [-6.20992, 106.85022], mode: 'KRL', order: -2 },
      { name: 'Stn. Matraman', coordinates: [-6.21290, 106.85960], mode: 'KRL', order: -1 },
    ],
    intermediateStops: [
      { name: 'Stn. Klender', coordinates: [-6.21330, 106.89950], mode: 'KRL', order: 1 },
      { name: 'Stn. Buaran', coordinates: [-6.21565, 106.92320], mode: 'KRL', order: 2 },
      { name: 'Stn. Klender Baru', coordinates: [-6.21755, 106.93985], mode: 'KRL', order: 3 },
      { name: 'Stn. Cakung', coordinates: [-6.21930, 106.95245], mode: 'KRL', order: 4 },
      { name: 'Stn. Kranji', coordinates: [-6.22435, 106.97935], mode: 'KRL', order: 5 },
    ],
  },
  {
    id: 'JAK-106·105',
    mode: 'JakLingko',
    origin: 'Stn. Jatinegara',
    destination: 'Stn. Tebet',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('20 Menit', new Date()),
    currentLocation: 'Halte Pasar Enjo',
    totalDuration: '20 Menit',
    durationMinutes: 20,
    modeCombination: 'JakLingko JAK-106 + JAK-105',
    corridorName: 'Transit JakLingko Kampung Melayu (JAK-106 → Kampung Melayu → JAK-105)',
    pathCoordinates: [
      [-6.21515, 106.87025],
      [-6.21950, 106.86790],
      [-6.22425, 106.86685],
      [-6.22490, 106.86220],
      [-6.22610, 106.85830],
    ],
    approachStops: [
      { name: 'Stn. Klender / Halte Flyover Klender', coordinates: [-6.21355, 106.89918], mode: 'JakLingko', order: -2 },
      { name: 'Halte Pasar Enjo', coordinates: [-6.21490, 106.87720], mode: 'JakLingko', order: -1 },
    ],
    intermediateStops: [
      { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], mode: 'JakLingko', order: 1 },
      { name: 'Jl. KH Abdullah Syafei (Kampung Melayu Kecil)', coordinates: [-6.22490, 106.86220], mode: 'JakLingko', order: 2 },
    ],
    steps: [
      {
        id: 'jkt-jak-1',
        stepNumber: 1,
        mode: 'JakLingko',
        instruction: 'Naik Mikrotrans JakLingko JAK-106 dari Stn. Jatinegara menuju Terminal Kampung Melayu.',
        detail: 'Menyusuri Jl. Jatinegara Timur langsung ke simpul Kampung Melayu',
        durationOrDistance: '8 mnt',
        coordinates: [-6.21515, 106.87025],
        stationName: 'Stn. Jatinegara',
      },
      {
        id: 'jkt-jak-2',
        stepNumber: 2,
        mode: 'Jalan Kaki',
        instruction: 'Turun di area Terminal Kampung Melayu dan lakukan jalan penghubung singkat 120 meter ke titik tunggu JAK-105.',
        detail: 'Perpindahan resmi antar-armada Mikrotrans di Terminal Kampung Melayu',
        durationOrDistance: '120m · 2 mnt',
        coordinates: [-6.22425, 106.86685],
        stationName: 'Halte Kampung Melayu',
      },
      {
        id: 'jkt-jak-3',
        stepNumber: 3,
        mode: 'JakLingko',
        instruction: 'Naik Mikrotrans JakLingko JAK-105 menyusuri Jl. KH Abdullah Syafei dan tiba langsung di Stn. Tebet.',
        detail: 'Berhenti tepat di depan akses Stn. Tebet tanpa memutar ke Sudirman',
        durationOrDistance: '10 mnt',
        coordinates: [-6.22610, 106.85830],
        stationName: 'Stn. Tebet',
      },
    ],
  },
  {
    id: 'TJ-01',
    mode: 'TransJakarta',
    origin: 'Blok M',
    destination: 'Kota Tua',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('42 Menit', new Date()),
    currentLocation: 'Karet Sudirman',
    totalDuration: '42 Menit',
    durationMinutes: 42,
    modeCombination: 'TransJakarta Koridor 1',
    corridorName: 'TransJakarta Koridor 1 (Blok M – Bundaran HI – Monas – Harmoni – Kota)',
    pathCoordinates: NETWORK_CORRIDORS.tjKoridor1.coordinates,
    steps: DEFAULT_TRANSIT_STEPS,
    intermediateStops: TJ_KORIDOR_1_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'TransJakarta' as const,
      order: idx + 1,
    })),
  },
  {
    id: 'TJ-05',
    mode: 'TransJakarta',
    origin: 'Halte Kampung Melayu',
    destination: 'Halte Ancol',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('38 Menit', new Date()),
    currentLocation: 'Halte Salemba Carolus',
    totalDuration: '38 Menit',
    durationMinutes: 38,
    modeCombination: 'TransJakarta Koridor 5',
    corridorName: 'TransJakarta Koridor 5 (Kampung Melayu – Matraman – Salemba – Senen – Ancol)',
    pathCoordinates: NETWORK_CORRIDORS.tjKoridor5.coordinates,
    intermediateStops: TJ_KORIDOR_5_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'TransJakarta' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'tj5-1',
        stepNumber: 1,
        mode: 'TransJakarta',
        instruction: 'Naik TransJakarta Koridor 5 (Kampung Melayu – Ancol) dari Halte Kampung Melayu.',
        detail: 'Melaju lurus ke utara melalui Matraman Raya dan Salemba Raya',
        durationOrDistance: '14 mnt',
        coordinates: [-6.22425, 106.86685],
        stationName: 'Halte Kampung Melayu',
      },
      {
        id: 'tj5-2',
        stepNumber: 2,
        mode: 'TransJakarta',
        instruction: 'Melewati Halte Matraman Baru, Salemba Carolus, Pal Putih, dan Halte Senen Sentral.',
        detail: 'Tetap berada di dalam bus Koridor 5 arah Gunung Sahari',
        durationOrDistance: '14 mnt',
        coordinates: [-6.17720, 106.84145],
        stationName: 'Halte Senen Sentral',
      },
      {
        id: 'tj5-3',
        stepNumber: 3,
        mode: 'TransJakarta',
        instruction: 'Melewati Budi Utomo, Gunung Sahari, Pademangan dan tiba di Halte Ancol.',
        detail: 'Tiba langsung di tujuan akhir Koridor 5',
        durationOrDistance: '10 mnt',
        coordinates: [-6.12590, 106.83640],
        stationName: 'Halte Ancol',
      },
    ],
  },
  {
    id: 'TJ-5C',
    mode: 'TransJakarta',
    origin: 'Halte Kampung Melayu',
    destination: 'Halte Monas',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('25 Menit', new Date()),
    currentLocation: 'Halte Cawang Sentral (BNN)',
    totalDuration: '25 Menit',
    durationMinutes: 25,
    modeCombination: 'TransJakarta Koridor 5C',
    corridorName: 'TransJakarta Koridor 5C (Kampung Melayu – Matraman – Senen – Monas)',
    pathCoordinates: NETWORK_CORRIDORS.tjKoridor5CDirect.coordinates,
    steps: [
      {
        id: 'tj5c-step-1',
        stepNumber: 1,
        mode: 'TransJakarta',
        instruction: 'Naik TransJakarta Koridor 5C (PGC – Juanda) langsung dari Halte Kampung Melayu.',
        detail: 'Rute langsung Koridor 5C arah Matraman, Senen & Monas tanpa perlu transit koridor lain',
        durationOrDistance: '3 mnt',
        coordinates: [-6.22425, 106.86685],
        stationName: 'Halte Kampung Melayu',
      },
      {
        id: 'tj5c-step-2',
        stepNumber: 2,
        mode: 'TransJakarta',
        instruction: 'Tetap di dalam bus Koridor 5C melewati Halte Matraman Baru, Salemba Carolus, Pal Putih, Senen Sentral, Kwitang, dan Balai Kota.',
        detail: 'Menyusuri Jl. Matraman Raya, Jl. Salemba Raya & Jl. Medan Merdeka Selatan',
        durationOrDistance: '19 mnt (6 halte)',
        coordinates: [-6.17720, 106.84145],
        stationName: 'Halte Senen Sentral',
      },
      {
        id: 'tj5c-step-3',
        stepNumber: 3,
        mode: 'TransJakarta',
        instruction: 'Turun tepat di Halte Monas (Jl. Medan Merdeka Barat) dan keluar halte menuju kawasan Monas.',
        detail: 'Tiba langsung di tujuan melalui Koridor 5C',
        durationOrDistance: '3 mnt',
        coordinates: [-6.17635, 106.82290],
        stationName: 'Halte Monas',
      },
    ],
    approachStops: [
      { name: 'Halte Cawang Sentral (BNN)', coordinates: [-6.24325, 106.86715], mode: 'TransJakarta', order: -2 },
      { name: 'Halte Bidara Cina', coordinates: [-6.23340, 106.86700], mode: 'TransJakarta', order: -1 },
    ],
    intermediateStops: [
      { name: 'Halte Matraman Baru', coordinates: [-6.21280, 106.86035], mode: 'TransJakarta', order: 1 },
      { name: 'Halte Salemba Carolus', coordinates: [-6.19790, 106.85225], mode: 'TransJakarta', order: 2 },
      { name: 'Halte Pal Putih', coordinates: [-6.18280, 106.84420], mode: 'TransJakarta', order: 3 },
      { name: 'Halte Senen Sentral', coordinates: [-6.17720, 106.84145], mode: 'TransJakarta', order: 4 },
      { name: 'Halte Kwitang', coordinates: [-6.18030, 106.83710], mode: 'TransJakarta', order: 5 },
      { name: 'Halte Balai Kota', coordinates: [-6.18115, 106.82780], mode: 'TransJakarta', order: 6 },
    ],
  },
  {
    id: 'TJ-07',
    mode: 'TransJakarta',
    origin: 'Halte Kampung Melayu',
    destination: 'Halte Kampung Rambutan',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('32 Menit', new Date()),
    currentLocation: 'PGC Cililitan',
    totalDuration: '32 Menit',
    durationMinutes: 32,
    modeCombination: 'TransJakarta Koridor 7',
    corridorName: 'TransJakarta Koridor 7 (Kampung Melayu – Cawang BNN – PGC – Kampung Rambutan)',
    pathCoordinates: NETWORK_CORRIDORS.tjKoridor7.coordinates,
    intermediateStops: TJ_KORIDOR_7_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'TransJakarta' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'tj7-1',
        stepNumber: 1,
        mode: 'TransJakarta',
        instruction: 'Naik TransJakarta Koridor 7 dari Halte Kampung Melayu arah selatan.',
        detail: 'Menyusuri Jl. Otto Iskandardinata menuju Cawang Sentral (BNN)',
        durationOrDistance: '10 mnt',
        coordinates: [-6.22425, 106.86685],
        stationName: 'Halte Kampung Melayu',
      },
      {
        id: 'tj7-2',
        stepNumber: 2,
        mode: 'TransJakarta',
        instruction: 'Melewati Cawang BNN, PGC Cililitan, Kramat Jati, dan Pasar Induk.',
        detail: 'Jalur langsung Koridor 7 tanpa transit menuju Pasar Rebo',
        durationOrDistance: '14 mnt',
        coordinates: [-6.26180, 106.86620],
        stationName: 'PGC Cililitan',
      },
      {
        id: 'tj7-3',
        stepNumber: 3,
        mode: 'TransJakarta',
        instruction: 'Melewati Tanah Merdeka dan tiba di Terminal / Halte Kampung Rambutan.',
        detail: 'Tiba langsung di simpul Terminal Kampung Rambutan',
        durationOrDistance: '8 mnt',
        coordinates: [-6.30935, 106.88245],
        stationName: 'Halte Kampung Rambutan',
      },
    ],
  },
  {
    id: 'TJ-11',
    mode: 'TransJakarta',
    origin: 'Terminal Pulo Gebang',
    destination: 'Halte Kampung Melayu',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('30 Menit', new Date()),
    currentLocation: 'Stn. Klender / Halte Flyover Klender',
    totalDuration: '30 Menit',
    durationMinutes: 30,
    modeCombination: 'TransJakarta Koridor 11',
    corridorName: 'TransJakarta Koridor 11 (Pulo Gebang – Klender – Jatinegara – Kampung Melayu)',
    pathCoordinates: NETWORK_CORRIDORS.tjKoridor11.coordinates,
    intermediateStops: TJ_KORIDOR_11_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'TransJakarta' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'tj11-1',
        stepNumber: 1,
        mode: 'TransJakarta',
        instruction: 'Naik TransJakarta Koridor 11 dari Terminal Pulo Gebang arah Kampung Melayu.',
        detail: 'Melewati Walikota Jakarta Timur, Penggilingan, dan Perumnas Klender',
        durationOrDistance: '12 mnt',
        coordinates: [-6.21382, 106.95222],
        stationName: 'Terminal Pulo Gebang',
      },
      {
        id: 'tj11-2',
        stepNumber: 2,
        mode: 'TransJakarta',
        instruction: 'Melewati Stn. Klender, Flyover Cipinang, Pasar Enjo, dan Stn. Jatinegara.',
        detail: 'Menyusuri koridor Jl. Bekasi Timur Raya secara berurutan',
        durationOrDistance: '12 mnt',
        coordinates: [-6.21355, 106.89918],
        stationName: 'Stn. Klender / Halte Flyover Klender',
      },
      {
        id: 'tj11-3',
        stepNumber: 3,
        mode: 'TransJakarta',
        instruction: 'Turun langsung di Halte Kampung Melayu.',
        detail: 'Terhubung dengan Koridor 5, 5C, 7, dan Mikrotrans JakLingko',
        durationOrDistance: '6 mnt',
        coordinates: [-6.22425, 106.86685],
        stationName: 'Halte Kampung Melayu',
      },
    ],
  },
  {
    id: 'LRT-CB',
    mode: 'LRT',
    origin: 'Stn. LRT Harjamukti',
    destination: 'Stn. LRT Dukuh Atas',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('32 Menit', new Date()),
    currentLocation: 'Stn. LRT Ciracas',
    totalDuration: '32 Menit',
    durationMinutes: 32,
    modeCombination: 'LRT Jabodebek Lin Cibubur',
    corridorName: 'LRT Jabodebek Lin Cibubur (Harjamukti – Cawang – Dukuh Atas)',
    pathCoordinates: NETWORK_CORRIDORS.lrtCibuburLine.coordinates,
    intermediateStops: LRT_CIBUBUR_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'LRT' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'lrt-cb-1',
        stepNumber: 1,
        mode: 'LRT',
        instruction: 'Naik LRT Jabodebek Lin Cibubur langsung dari Stn. LRT Harjamukti (Tanpa Transit).',
        detail: 'Kereta layang otomatis menuju arah Dukuh Atas via Cawang',
        durationOrDistance: '14 mnt',
        coordinates: [-6.37380, 106.89620],
        stationName: 'Stn. LRT Harjamukti',
      },
      {
        id: 'lrt-cb-2',
        stepNumber: 2,
        mode: 'LRT',
        instruction: 'Melewati Stn. LRT Ciracas, Kampung Rambutan, Taman Mini, dan Stn. LRT Cawang.',
        detail: 'Tetap berada di dalam rangkaian menuju jalur Kuningan – Rasuna Said',
        durationOrDistance: '10 mnt',
        coordinates: [-6.24570, 106.87120],
        stationName: 'Stn. LRT Cawang',
      },
      {
        id: 'lrt-cb-3',
        stepNumber: 3,
        mode: 'LRT',
        instruction: 'Tiba langsung di Stn. LRT Dukuh Atas (Kawasan Integrasi Sudirman).',
        detail: 'Terhubung langsung ke KRL Sudirman, MRT Dukuh Atas BNI & TransJakarta Koridor 1',
        durationOrDistance: '8 mnt',
        coordinates: [-6.20440, 106.82450],
        stationName: 'Stn. LRT Dukuh Atas',
      },
    ],
  },
  {
    id: 'JAK-106',
    mode: 'JakLingko',
    origin: 'Terminal Klender',
    destination: 'Halte Kampung Melayu',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('22 Menit', new Date()),
    currentLocation: 'Stn. Klender / Halte Flyover Klender',
    totalDuration: '22 Menit',
    durationMinutes: 22,
    modeCombination: 'JakLingko JAK-106',
    corridorName: 'Mikrotrans JakLingko JAK-106 (Terminal Klender – Stn. Klender – Stn. Jatinegara – Kampung Melayu)',
    pathCoordinates: JAK_106_STATIONS.map((s) => s.coordinates),
    intermediateStops: JAK_106_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'JakLingko' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'jak106-1',
        stepNumber: 1,
        mode: 'JakLingko',
        instruction: 'Naik Mikrotrans JakLingko JAK-106 dari Terminal Klender menuju Stn. Klender & Jl. Pahlawan Revolusi.',
        detail: 'Melayani jalur pengumpan menuju koridor Bekasi Timur Raya',
        durationOrDistance: '8 mnt',
        coordinates: [-6.21420, 106.90650],
        stationName: 'Terminal Klender',
      },
      {
        id: 'jak106-2',
        stepNumber: 2,
        mode: 'JakLingko',
        instruction: 'Melewati Halte Flyover Cipinang, Pasar Enjo, dan Stn. Jatinegara.',
        detail: 'Tetap di dalam armada JAK-106 arah barat menuju Kampung Melayu',
        durationOrDistance: '10 mnt',
        coordinates: [-6.21515, 106.87025],
        stationName: 'Stn. Jatinegara',
      },
      {
        id: 'jak106-3',
        stepNumber: 3,
        mode: 'JakLingko',
        instruction: 'Tiba langsung di Terminal / Halte Kampung Melayu.',
        detail: 'Terhubung dengan JakLingko JAK-105, JAK-02, JAK-50 & TransJakarta',
        durationOrDistance: '4 mnt',
        coordinates: [-6.22425, 106.86685],
        stationName: 'Halte Kampung Melayu',
      },
    ],
  },
  {
    id: 'JAK-105',
    mode: 'JakLingko',
    origin: 'Stn. Tebet',
    destination: 'Rusun Cipinang Muara',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('19 Menit', new Date()),
    currentLocation: 'Halte Kampung Melayu',
    totalDuration: '19 Menit',
    durationMinutes: 19,
    modeCombination: 'JakLingko JAK-105',
    corridorName: 'Mikrotrans JakLingko JAK-105 (Stn. Tebet – Kampung Melayu – Rusun Cipinang Muara)',
    pathCoordinates: NETWORK_CORRIDORS.jak105TebetCipinangMuara.coordinates,
    intermediateStops: JAK_105_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'JakLingko' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'jak105-1',
        stepNumber: 1,
        mode: 'JakLingko',
        instruction: 'Naik Mikrotrans JakLingko JAK-105 dari Stn. Tebet menuju Kampung Melayu.',
        detail: 'Melintasi Jl. KH Abdullah Syafei & Bukit Duri',
        durationOrDistance: '10 mnt',
        coordinates: [-6.22610, 106.85830],
        stationName: 'Stn. Tebet',
      },
      {
        id: 'jak105-2',
        stepNumber: 2,
        mode: 'JakLingko',
        instruction: 'Melewati Terminal / Halte Kampung Melayu menuju Jl. Cipinang Muara.',
        detail: 'Menyusuri koridor Jatinegara Timur & Bassura',
        durationOrDistance: '5 mnt',
        coordinates: [-6.22425, 106.86685],
        stationName: 'Halte Kampung Melayu',
      },
      {
        id: 'jak105-3',
        stepNumber: 3,
        mode: 'JakLingko',
        instruction: 'Tiba langsung di Rusun Cipinang Muara.',
        detail: 'Titik henti akhir JAK-105 di Jakarta Timur',
        durationOrDistance: '4 mnt',
        coordinates: [-6.22480, 106.88560],
        stationName: 'Rusun Cipinang Muara',
      },
    ],
  },
  {
    id: 'JAK-102',
    mode: 'JakLingko',
    origin: 'Blok M',
    destination: 'Stn. MRT Lebak Bulus Grab',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('24 Menit', new Date()),
    currentLocation: 'Pondok Indah (JAK-102)',
    totalDuration: '24 Menit',
    durationMinutes: 24,
    modeCombination: 'JakLingko JAK-102',
    corridorName: 'Mikrotrans JakLingko JAK-102 (Blok M – Radio Dalam – Pondok Indah – Lebak Bulus)',
    pathCoordinates: NETWORK_CORRIDORS.jak102BlokMLebakBulus.coordinates,
    intermediateStops: JAK_102_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'JakLingko' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'jak102-1',
        stepNumber: 1,
        mode: 'JakLingko',
        instruction: 'Naik Mikrotrans JakLingko JAK-102 dari Terminal Blok M arah selatan.',
        detail: 'Melewati Taman Barito & Jl. Radio Dalam',
        durationOrDistance: '10 mnt',
        coordinates: [-6.24350, 106.80160],
        stationName: 'Blok M',
      },
      {
        id: 'jak102-2',
        stepNumber: 2,
        mode: 'JakLingko',
        instruction: 'Melewati Gandaria & koridor Pondok Indah menuju Jl. RA Kartini.',
        detail: 'Melayani kawasan pemukiman Jakarta Selatan',
        durationOrDistance: '8 mnt',
        coordinates: [-6.26540, 106.78380],
        stationName: 'Pondok Indah (JAK-102)',
      },
      {
        id: 'jak102-3',
        stepNumber: 3,
        mode: 'JakLingko',
        instruction: 'Tiba di Terminal / Stn. MRT Lebak Bulus Grab.',
        detail: 'Terintegrasi dengan MRT Jakarta & TransJakarta Koridor 8',
        durationOrDistance: '6 mnt',
        coordinates: [-6.28920, 106.77450],
        stationName: 'Stn. MRT Lebak Bulus Grab',
      },
    ],
  },
  {
    id: 'JAK-34',
    mode: 'JakLingko',
    origin: 'Terminal Rawamangun',
    destination: 'Terminal Klender',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('18 Menit', new Date()),
    currentLocation: 'Stn. Klender / Halte Flyover Klender',
    totalDuration: '18 Menit',
    durationMinutes: 18,
    modeCombination: 'JakLingko JAK-34',
    corridorName: 'Mikrotrans JakLingko JAK-34 (Terminal Rawamangun – Velodrome – Stn. Klender – Terminal Klender)',
    pathCoordinates: NETWORK_CORRIDORS.jak34RawamangunKlender.coordinates,
    intermediateStops: JAK_34_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'JakLingko' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'jak34-1',
        stepNumber: 1,
        mode: 'JakLingko',
        instruction: 'Naik Mikrotrans JakLingko JAK-34 dari Terminal Rawamangun melewati Jl. Pemuda / Velodrome.',
        detail: 'Menyusuri koridor Rawamangun menuju Cipinang',
        durationOrDistance: '8 mnt',
        coordinates: [-6.19720, 106.88910],
        stationName: 'Terminal Rawamangun',
      },
      {
        id: 'jak34-2',
        stepNumber: 2,
        mode: 'JakLingko',
        instruction: 'Melewati Stn. Klender / Halte Flyover Klender dan tiba di Terminal Klender.',
        detail: 'Terhubung dengan KRL Cikarang Line & JAK-106',
        durationOrDistance: '10 mnt',
        coordinates: [-6.21420, 106.90650],
        stationName: 'Terminal Klender',
      },
    ],
  },
  {
    id: 'JAK-43B',
    mode: 'JakLingko',
    origin: 'Tongtek (Bukit Duri)',
    destination: 'Stn. Tebet',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('14 Menit', new Date()),
    currentLocation: 'Jl. Dr. Saharjo / Tebet Utara',
    totalDuration: '14 Menit',
    durationMinutes: 14,
    modeCombination: 'JakLingko JAK-43B',
    corridorName: 'Mikrotrans JakLingko JAK-43B (Tongtek – Saharjo – Pasar Tebet – Stn. Tebet)',
    pathCoordinates: NETWORK_CORRIDORS.jak43bTongtekTebet.coordinates,
    intermediateStops: JAK_43B_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'JakLingko' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'jak43b-1',
        stepNumber: 1,
        mode: 'JakLingko',
        instruction: 'Naik Mikrotrans JakLingko JAK-43B dari kawasan Tongtek (Bukit Duri).',
        detail: 'Menyusuri Jl. Dr. Saharjo dan Jl. Tebet Utara',
        durationOrDistance: '8 mnt',
        coordinates: [-6.21880, 106.85480],
        stationName: 'Tongtek (Bukit Duri)',
      },
      {
        id: 'jak43b-2',
        stepNumber: 2,
        mode: 'JakLingko',
        instruction: 'Melewati Pasar Tebet Barat dan tiba langsung di Stn. Tebet.',
        detail: 'Terintegrasi dengan KRL Bogor Line & JAK-105',
        durationOrDistance: '6 mnt',
        coordinates: [-6.22610, 106.85830],
        stationName: 'Stn. Tebet',
      },
    ],
  },
  {
    id: 'JAK-02',
    mode: 'JakLingko',
    origin: 'Halte Kampung Melayu',
    destination: 'Duren Sawit / Buaran Timur',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('18 Menit', new Date()),
    currentLocation: 'Jl. Pahlawan Revolusi (Pondok Bambu)',
    totalDuration: '18 Menit',
    durationMinutes: 18,
    modeCombination: 'JakLingko JAK-02',
    corridorName: 'Mikrotrans JakLingko JAK-02 (Kampung Melayu – Pondok Bambu – Duren Sawit)',
    pathCoordinates: NETWORK_CORRIDORS.jak02DurenSawit.coordinates,
    intermediateStops: JAK_02_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'JakLingko' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'jak02-1',
        stepNumber: 1,
        mode: 'JakLingko',
        instruction: 'Naik Mikrotrans JakLingko JAK-02 dari Terminal / Halte Kampung Melayu.',
        detail: 'Melayani jalur pengumpan menuju Cipinang Muara & Pondok Bambu',
        durationOrDistance: '10 mnt',
        coordinates: [-6.22425, 106.86685],
        stationName: 'Halte Kampung Melayu',
      },
      {
        id: 'jak02-2',
        stepNumber: 2,
        mode: 'JakLingko',
        instruction: 'Tiba langsung di kawasan Duren Sawit / Buaran Timur.',
        detail: 'Armada berhenti tepat di koridor Jl. Kolonel Sugiono',
        durationOrDistance: '8 mnt',
        coordinates: [-6.23140, 106.91250],
        stationName: 'Duren Sawit / Buaran Timur',
      },
    ],
  },
  {
    id: 'JAK-50',
    mode: 'JakLingko',
    origin: 'Halte Kampung Melayu',
    destination: 'Cibubur Junction',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('34 Menit', new Date()),
    currentLocation: 'Halte Kramat Jati',
    totalDuration: '34 Menit',
    durationMinutes: 34,
    modeCombination: 'JakLingko JAK-50',
    corridorName: 'Mikrotrans JakLingko JAK-50 (Kampung Melayu – Cawang – Kramat Jati – Cibubur)',
    pathCoordinates: NETWORK_CORRIDORS.jak50KampungMelayuCibubur.coordinates,
    intermediateStops: JAK_50_STATIONS.slice(1, -1).map((n, idx) => ({
      name: n.name,
      coordinates: n.coordinates,
      mode: 'JakLingko' as const,
      order: idx + 1,
    })),
    steps: [
      {
        id: 'jak50-1',
        stepNumber: 1,
        mode: 'JakLingko',
        instruction: 'Naik Mikrotrans JakLingko JAK-50 dari Terminal / Halte Kampung Melayu.',
        detail: 'Melaju menuju Cawang BNN dan Jl. Raya Bogor',
        durationOrDistance: '12 mnt',
        coordinates: [-6.22425, 106.86685],
        stationName: 'Halte Kampung Melayu',
      },
      {
        id: 'jak50-2',
        stepNumber: 2,
        mode: 'JakLingko',
        instruction: 'Melewati Kramat Jati, Pinang Ranti / Taman Mini menuju Cibubur.',
        detail: 'Melayani jalur pengumpan koridor Jakarta Timur bagian selatan',
        durationOrDistance: '14 mnt',
        coordinates: [-6.29230, 106.88560],
        stationName: 'Stn. LRT Taman Mini',
      },
      {
        id: 'jak50-3',
        stepNumber: 3,
        mode: 'JakLingko',
        instruction: 'Tiba di titik henti Cibubur Junction (dekat Stn. LRT Harjamukti).',
        detail: 'Terintegrasi dengan LRT Jabodebek Lin Cibubur',
        durationOrDistance: '8 mnt',
        coordinates: [-6.37120, 106.89350],
        stationName: 'Cibubur Junction',
      },
    ],
  },
  {
    id: 'KRL-204',
    mode: 'KRL',
    origin: 'Stn. Jatinegara',
    destination: 'Stn. Sudirman',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('18 Menit', new Date()),
    currentLocation: 'Stn. Klender',
    totalDuration: '18 Menit',
    durationMinutes: 18,
    modeCombination: 'KRL Cikarang Line',
    corridorName: 'KRL Commuter Line Cikarang Line (Direct Tanpa Transit)',
    pathCoordinates: NETWORK_CORRIDORS.krlCikarangLine.coordinates,
    approachStops: [
      { name: 'Stn. Buaran', coordinates: [-6.21565, 106.92320], mode: 'KRL', order: -2 },
      { name: 'Stn. Klender', coordinates: [-6.21330, 106.89950], mode: 'KRL', order: -1 },
    ],
    intermediateStops: [
      { name: 'Stn. Matraman', coordinates: [-6.21290, 106.85960], mode: 'KRL', order: 1 },
      { name: 'Stn. Manggarai', coordinates: [-6.20992, 106.85022], mode: 'KRL', order: 2 },
    ],
    steps: [
      {
        id: 'krl-1',
        stepNumber: 1,
        mode: 'KRL',
        instruction: 'Naik KRL Commuter Line Cikarang Line langsung dari Stn. Jatinegara (Tanpa Transit).',
        detail: 'Jalur kereta rel listrik arah Manggarai / Tanah Abang',
        durationOrDistance: '7 mnt',
        coordinates: [-6.21515, 106.87025],
        stationName: 'Stn. Jatinegara',
      },
      {
        id: 'krl-2',
        stepNumber: 2,
        mode: 'KRL',
        instruction: 'Tetap di dalam kereta melewati Stn. Matraman & Stn. Manggarai.',
        detail: 'Rute langsung di jalur Cikarang Line tanpa perlu pindah kereta',
        durationOrDistance: '8 mnt',
        coordinates: [-6.20992, 106.85022],
        stationName: 'Stn. Manggarai',
      },
      {
        id: 'krl-3',
        stepNumber: 3,
        mode: 'KRL',
        instruction: 'Turun langsung di Stn. Sudirman (Kawasan Integrasi Dukuh Atas).',
        detail: 'Terhubung langsung ke Stn. BNI City, MRT Dukuh Atas & TransJakarta',
        durationOrDistance: '3 mnt',
        coordinates: [-6.20242, 106.82342],
        stationName: 'Stn. Sudirman',
      },
    ],
  },
  {
    id: 'MRT-08',
    mode: 'MRT',
    origin: 'Blok M',
    destination: 'Stn. Bundaran HI',
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('16 Menit', new Date()),
    currentLocation: 'Stn. MRT Blok A',
    totalDuration: '16 Menit',
    durationMinutes: 16,
    modeCombination: 'MRT Jakarta',
    corridorName: 'MRT Jakarta Lin Utara–Selatan (Rute Langsung / Direct)',
    pathCoordinates: NETWORK_CORRIDORS.mrtJakarta.coordinates,
    approachStops: [
      { name: 'Stn. MRT Haji Nawi', coordinates: [-6.26670, 106.79730], mode: 'MRT', order: -2 },
      { name: 'Stn. MRT Blok A', coordinates: [-6.25570, 106.79710], mode: 'MRT', order: -1 },
    ],
    intermediateStops: [
      { name: 'Stn. MRT ASEAN', coordinates: [-6.23920, 106.79840], mode: 'MRT', order: 1 },
      { name: 'Stn. MRT Senayan Mastercard', coordinates: [-6.22665, 106.80255], mode: 'MRT', order: 2 },
      { name: 'Stn. MRT Istora Mandiri', coordinates: [-6.22220, 106.80700], mode: 'MRT', order: 3 },
      { name: 'Stn. MRT Bendungan Hilir', coordinates: [-6.21520, 106.81720], mode: 'MRT', order: 4 },
      { name: 'Stn. MRT Setiabudi Astra', coordinates: [-6.20880, 106.82155], mode: 'MRT', order: 5 },
      { name: 'Stn. MRT Dukuh Atas BNI', coordinates: [-6.20182, 106.82280], mode: 'MRT', order: 6 },
    ],
    steps: [
      {
        id: 'mrt-1',
        stepNumber: 1,
        mode: 'MRT',
        instruction: 'Naik MRT Jakarta Lin Utara–Selatan langsung dari Stn. Blok M BCA (Tanpa Transit).',
        detail: 'Kereta Ratangga arah Bundaran HI (Headway 5 menit)',
        durationOrDistance: '10 mnt (4 stasiun)',
        coordinates: [-6.24350, 106.80160],
        stationName: 'Blok M',
      },
      {
        id: 'mrt-2',
        stepNumber: 2,
        mode: 'MRT',
        instruction: 'Melewati ASEAN, Senayan, Istora, Bendungan Hilir, Setiabudi, Dukuh Atas, dan tiba langsung di Stn. Bundaran HI.',
        detail: 'Keluar melalui Pintu A arah Plaza Indonesia / Halte TJ',
        durationOrDistance: '6 mnt',
        coordinates: [-6.19312, 106.82300],
        stationName: 'Stn. Bundaran HI',
      },
    ],
  },
] as TransitRoute[]).map((r) => synchronizeRouteDuration(r));

/**
 * Finds index of a station in an ordered corridor station list using longest keyword match
 */
function findStationIndexInLine(
  query: string,
  lineStations: OrderedCorridorNode[],
  isRailLine = true
): number {
  const q = (query || '').toLowerCase().trim();
  if (!q) return -1;
  // Avoid matching "Halte Flyover Cipinang" as KRL/MRT/LRT station if user specifically typed "Halte" without "Stn"
  if (isRailLine && q.includes('halte') && !q.includes('stn') && !q.includes('stasiun')) {
    return -1;
  }

  let bestIdx = -1;
  let bestKwLen = 0;
  for (let i = 0; i < lineStations.length; i++) {
    const st = lineStations[i];
    for (const kw of st.keywords) {
      if (q.includes(kw) && kw.length > bestKwLen) {
        bestKwLen = kw.length;
        bestIdx = i;
      }
    }
  }
  return bestIdx;
}

/**
 * Collects all same-corridor direct (Tanpa Transit) options across KRL, MRT, LRT, TransJakarta, and JakLingko
 */
export function tryBuildSameLineRouteOptions(
  originClean: string,
  destClean: string,
  preferredMode: TransportMode | 'ALL' = 'ALL'
): TransitRoute[] {
  const candidates: TransitRoute[] = [];
  try {
    // 1. KRL Cikarang Line
    const cikOrigIdx = findStationIndexInLine(originClean, KRL_CIKARANG_LINE_STATIONS, true);
    const cikDestIdx = findStationIndexInLine(destClean, KRL_CIKARANG_LINE_STATIONS, true);

    if (cikOrigIdx !== -1 && cikDestIdx !== -1 && cikOrigIdx !== cikDestIdx) {
      const isEastbound = cikOrigIdx > cikDestIdx;
      const sliceStart = Math.min(cikOrigIdx, cikDestIdx);
      const sliceEnd = Math.max(cikOrigIdx, cikDestIdx);
      const segment = KRL_CIKARANG_LINE_STATIONS.slice(sliceStart, sliceEnd + 1);
      const orderedNodes = isEastbound ? [...segment].reverse() : segment;

      const origNode = orderedNodes[0];
      const destNode = orderedNodes[orderedNodes.length - 1];
      const intermediateNodes = orderedNodes.slice(1, -1);
      const intermediateNames =
        intermediateNodes.length > 0
          ? intermediateNodes.map((n) => n.name.replace('Stn. ', '')).join(' → ')
          : 'Langsung stasiun berikutnya';

      const directionLabel = isEastbound
        ? 'Arah Bekasi / Cikarang'
        : 'Arah Jatinegara / Manggarai / Tanah Abang';

      const midNode =
        intermediateNodes.length > 0
          ? intermediateNodes[Math.floor(intermediateNodes.length / 2)]
          : destNode;

      const totalMins = Math.max(6, (orderedNodes.length - 1) * 4);
      const rideMins = Math.max(3, totalMins - 4);

      const upstreamApproach: RouteStop[] = [];
      if (isEastbound) {
        if (cikOrigIdx + 2 < KRL_CIKARANG_LINE_STATIONS.length) {
          const n2 = KRL_CIKARANG_LINE_STATIONS[cikOrigIdx + 2];
          upstreamApproach.push({ name: n2.name, coordinates: n2.coordinates, mode: 'KRL', order: -2 });
        }
        if (cikOrigIdx + 1 < KRL_CIKARANG_LINE_STATIONS.length) {
          const n1 = KRL_CIKARANG_LINE_STATIONS[cikOrigIdx + 1];
          upstreamApproach.push({ name: n1.name, coordinates: n1.coordinates, mode: 'KRL', order: -1 });
        }
      } else {
        if (cikOrigIdx - 2 >= 0) {
          const n2 = KRL_CIKARANG_LINE_STATIONS[cikOrigIdx - 2];
          upstreamApproach.push({ name: n2.name, coordinates: n2.coordinates, mode: 'KRL', order: -2 });
        }
        if (cikOrigIdx - 1 >= 0) {
          const n1 = KRL_CIKARANG_LINE_STATIONS[cikOrigIdx - 1];
          upstreamApproach.push({ name: n1.name, coordinates: n1.coordinates, mode: 'KRL', order: -1 });
        }
      }

      candidates.push(
        synchronizeRouteDuration({
          id:
            origNode.name.includes('Jatinegara') && destNode.name.includes('Bekasi')
              ? 'KRL-BKS'
              : 'KRL-DIR',
          mode: 'KRL',
          origin: origNode.name,
          destination: destNode.name,
          status: 'Berjalan Lancar',
          eta: computeDynamicEtaWib(`${totalMins} Menit`, new Date()),
          currentLocation: upstreamApproach[0]?.name || origNode.name,
          totalDuration: `${totalMins} Menit`,
          durationMinutes: totalMins,
          modeCombination: 'KRL Commuter Line Cikarang',
          corridorName: `KRL Cikarang Line — Rute Langsung / Direct (Tanpa Transit)`,
          pathCoordinates: orderedNodes.map((n) => n.coordinates),
          approachStops: upstreamApproach,
          intermediateStops: intermediateNodes.map((n, idx) => ({
            name: n.name,
            coordinates: n.coordinates,
            mode: 'KRL' as const,
            order: idx + 1,
          })),
          steps: [
            {
              id: `krl-dir-1-${Date.now()}`,
              stepNumber: 1,
              mode: 'KRL',
              instruction: `Naik KRL Commuter Line Cikarang Line (${directionLabel}) LANGSUNG dari ${origNode.name} (Tanpa Transit).`,
              detail: `Stasiun asal & tujuan berada di satu jalur KRL Cikarang Line yang sama`,
              durationOrDistance: '2 mnt',
              coordinates: origNode.coordinates,
              stationName: origNode.name,
            },
            {
              id: `krl-dir-2-${Date.now()}`,
              stepNumber: 2,
              mode: 'KRL',
              instruction:
                intermediateNodes.length > 0
                  ? `Tetap di dalam kereta melewati stasiun antara secara berurutan: ${intermediateNames}.`
                  : `Perjalanan langsung menuju stasiun berikutnya tanpa perlu pindah peron.`,
              detail: `Tidak perlu turun atau transit di ${midNode.name} maupun stasiun antara lainnya`,
              durationOrDistance: `${rideMins} mnt (${orderedNodes.length - 1} stasiun)`,
              coordinates: midNode.coordinates,
              stationName: `${midNode.name} (Lewat Langsung)`,
            },
            {
              id: `krl-dir-3-${Date.now()}`,
              stepNumber: 3,
              mode: 'KRL',
              instruction: `Tiba langsung di ${destNode.name}, turun di peron dan keluar menuju titik tujuan.`,
              detail: `Perjalanan langsung selesai di stasiun tujuan`,
              durationOrDistance: '2 mnt',
              coordinates: destNode.coordinates,
              stationName: destNode.name,
            },
          ],
        })
      );
    }

    // 2. KRL Bogor Line Direct
    const bogOrigIdx = findStationIndexInLine(originClean, KRL_BOGOR_LINE_STATIONS, true);
    const bogDestIdx = findStationIndexInLine(destClean, KRL_BOGOR_LINE_STATIONS, true);

    if (bogOrigIdx !== -1 && bogDestIdx !== -1 && bogOrigIdx !== bogDestIdx) {
      const isSouthbound = bogOrigIdx < bogDestIdx;
      const sliceStart = Math.min(bogOrigIdx, bogDestIdx);
      const sliceEnd = Math.max(bogOrigIdx, bogDestIdx);
      const segment = KRL_BOGOR_LINE_STATIONS.slice(sliceStart, sliceEnd + 1);
      const orderedNodes = isSouthbound ? segment : [...segment].reverse();

      const origNode = orderedNodes[0];
      const destNode = orderedNodes[orderedNodes.length - 1];
      const intermediateNodes = orderedNodes.slice(1, -1);
      const intermediateNames =
        intermediateNodes.length > 0
          ? intermediateNodes.map((n) => n.name.replace('Stn. ', '')).join(' → ')
          : 'Langsung stasiun berikutnya';

      const directionLabel = isSouthbound ? 'Arah Depok / Bogor' : 'Arah Manggarai / Jakarta Kota';
      const midNode =
        intermediateNodes.length > 0
          ? intermediateNodes[Math.floor(intermediateNodes.length / 2)]
          : destNode;
      const totalMins = Math.max(6, (orderedNodes.length - 1) * 4);
      const rideMins = Math.max(3, totalMins - 4);

      candidates.push(
        synchronizeRouteDuration({
          id: 'KRL-BGR',
          mode: 'KRL',
          origin: origNode.name,
          destination: destNode.name,
          status: 'Berjalan Lancar',
          eta: computeDynamicEtaWib(`${totalMins} Menit`, new Date()),
          currentLocation: origNode.name,
          totalDuration: `${totalMins} Menit`,
          durationMinutes: totalMins,
          modeCombination: 'KRL Commuter Line Bogor',
          corridorName: `KRL Bogor Line — Rute Langsung / Direct (Tanpa Transit)`,
          pathCoordinates: orderedNodes.map((n) => n.coordinates),
          intermediateStops: intermediateNodes.map((n, idx) => ({
            name: n.name,
            coordinates: n.coordinates,
            mode: 'KRL' as const,
            order: idx + 1,
          })),
          steps: [
            {
              id: `bgr-dir-1-${Date.now()}`,
              stepNumber: 1,
              mode: 'KRL',
              instruction: `Naik KRL Commuter Line Bogor Line (${directionLabel}) LANGSUNG dari ${origNode.name} (Tanpa Transit).`,
              detail: `Berada di satu jalur KRL Bogor Line yang sama`,
              durationOrDistance: '2 mnt',
              coordinates: origNode.coordinates,
              stationName: origNode.name,
            },
            {
              id: `bgr-dir-2-${Date.now()}`,
              stepNumber: 2,
              mode: 'KRL',
              instruction: `Tetap di dalam kereta melewati stasiun antara secara berurutan: ${intermediateNames}.`,
              detail: `Tidak perlu transit di stasiun antara`,
              durationOrDistance: `${rideMins} mnt (${orderedNodes.length - 1} stasiun)`,
              coordinates: midNode.coordinates,
              stationName: `${midNode.name} (Lewat Langsung)`,
            },
            {
              id: `bgr-dir-3-${Date.now()}`,
              stepNumber: 3,
              mode: 'KRL',
              instruction: `Tiba langsung di ${destNode.name}, turun di peron dan keluar menuju titik tujuan.`,
              detail: `Perjalanan langsung selesai`,
              durationOrDistance: '2 mnt',
              coordinates: destNode.coordinates,
              stationName: destNode.name,
            },
          ],
        })
      );
    }

    // 3. MRT North-South Line Direct
    const mrtOrigIdx = findStationIndexInLine(originClean, MRT_NORTH_SOUTH_STATIONS, true);
    const mrtDestIdx = findStationIndexInLine(destClean, MRT_NORTH_SOUTH_STATIONS, true);

    if (mrtOrigIdx !== -1 && mrtDestIdx !== -1 && mrtOrigIdx !== mrtDestIdx) {
      const isNorthbound = mrtOrigIdx < mrtDestIdx;
      const sliceStart = Math.min(mrtOrigIdx, mrtDestIdx);
      const sliceEnd = Math.max(mrtOrigIdx, mrtDestIdx);
      const segment = MRT_NORTH_SOUTH_STATIONS.slice(sliceStart, sliceEnd + 1);
      const orderedNodes = isNorthbound ? segment : [...segment].reverse();

      const origNode = orderedNodes[0];
      const destNode = orderedNodes[orderedNodes.length - 1];
      const intermediateNodes = orderedNodes.slice(1, -1);
      const intermediateNames =
        intermediateNodes.length > 0
          ? intermediateNodes.map((n) => n.name.replace('Stn. MRT ', '')).join(' → ')
          : 'Langsung stasiun berikutnya';

      const midNode =
        intermediateNodes.length > 0
          ? intermediateNodes[Math.floor(intermediateNodes.length / 2)]
          : destNode;
      const totalMins = Math.max(6, (orderedNodes.length - 1) * 3);
      const rideMins = Math.max(3, totalMins - 4);

      candidates.push(
        synchronizeRouteDuration({
          id: 'MRT-08',
          mode: 'MRT',
          origin: origNode.name,
          destination: destNode.name,
          status: 'Berjalan Lancar',
          eta: computeDynamicEtaWib(`${totalMins} Menit`, new Date()),
          currentLocation: origNode.name,
          totalDuration: `${totalMins} Menit`,
          durationMinutes: totalMins,
          modeCombination: 'MRT Jakarta',
          corridorName: `MRT Jakarta Lin Utara–Selatan — Rute Langsung / Direct`,
          pathCoordinates: orderedNodes.map((n) => n.coordinates),
          intermediateStops: intermediateNodes.map((n, idx) => ({
            name: n.name,
            coordinates: n.coordinates,
            mode: 'MRT' as const,
            order: idx + 1,
          })),
          steps: [
            {
              id: `mrt-dir-1-${Date.now()}`,
              stepNumber: 1,
              mode: 'MRT',
              instruction: `Naik MRT Jakarta Lin Utara–Selatan LANGSUNG dari ${origNode.name} (Tanpa Transit).`,
              detail: isNorthbound ? 'Arah Bundaran HI' : 'Arah Lebak Bulus Grab',
              durationOrDistance: '2 mnt',
              coordinates: origNode.coordinates,
              stationName: origNode.name,
            },
            {
              id: `mrt-dir-2-${Date.now()}`,
              stepNumber: 2,
              mode: 'MRT',
              instruction: `Tetap di dalam kereta melewati stasiun antara secara berurutan: ${intermediateNames}.`,
              detail: 'Perjalanan langsung satu jalur MRT tanpa transit',
              durationOrDistance: `${rideMins} mnt`,
              coordinates: midNode.coordinates,
              stationName: `${midNode.name} (Lewat Langsung)`,
            },
            {
              id: `mrt-dir-3-${Date.now()}`,
              stepNumber: 3,
              mode: 'MRT',
              instruction: `Tiba langsung di ${destNode.name}, turun di peron dan keluar menuju titik tujuan.`,
              detail: 'Tiba tepat di stasiun tujuan',
              durationOrDistance: '2 mnt',
              coordinates: destNode.coordinates,
              stationName: destNode.name,
            },
          ],
        })
      );
    }

    // 4. LRT Jabodebek Lin Cibubur & Lin Bekasi Direct
    for (const [lineCode, lineName, lineStations] of [
      ['LRT-CB', 'LRT Jabodebek Lin Cibubur', LRT_CIBUBUR_STATIONS],
      ['LRT-BK', 'LRT Jabodebek Lin Bekasi', LRT_BEKASI_STATIONS],
    ] as const) {
      const lrtOrigIdx = findStationIndexInLine(originClean, lineStations, true);
      const lrtDestIdx = findStationIndexInLine(destClean, lineStations, true);
      if (lrtOrigIdx !== -1 && lrtDestIdx !== -1 && lrtOrigIdx !== lrtDestIdx) {
        const isNorthbound = lrtOrigIdx < lrtDestIdx;
        const sliceStart = Math.min(lrtOrigIdx, lrtDestIdx);
        const sliceEnd = Math.max(lrtOrigIdx, lrtDestIdx);
        const segment = lineStations.slice(sliceStart, sliceEnd + 1);
        const orderedNodes = isNorthbound ? segment : [...segment].reverse();

        const origNode = orderedNodes[0];
        const destNode = orderedNodes[orderedNodes.length - 1];
        const intermediateNodes = orderedNodes.slice(1, -1);
        const midNode =
          intermediateNodes.length > 0
            ? intermediateNodes[Math.floor(intermediateNodes.length / 2)]
            : destNode;
        const totalMins = Math.max(6, (orderedNodes.length - 1) * 3);
        const rideMins = Math.max(3, totalMins - 4);

        candidates.push(
          synchronizeRouteDuration({
            id: lineCode,
            mode: 'LRT',
            origin: origNode.name,
            destination: destNode.name,
            status: 'Berjalan Lancar',
            eta: computeDynamicEtaWib(`${totalMins} Menit`, new Date()),
            currentLocation: origNode.name,
            totalDuration: `${totalMins} Menit`,
            durationMinutes: totalMins,
            modeCombination: lineName,
            corridorName: `${lineName} — Rute Langsung / Direct`,
            pathCoordinates: orderedNodes.map((n) => n.coordinates),
            intermediateStops: intermediateNodes.map((n, idx) => ({
              name: n.name,
              coordinates: n.coordinates,
              mode: 'LRT' as const,
              order: idx + 1,
            })),
            steps: [
              {
                id: `lrt-dir-1-${Date.now()}`,
                stepNumber: 1,
                mode: 'LRT',
                instruction: `Naik ${lineName} LANGSUNG dari ${origNode.name} (Tanpa Transit).`,
                detail: isNorthbound ? 'Arah Stn. LRT Dukuh Atas' : 'Arah Terminal Akhir LRT',
                durationOrDistance: '2 mnt',
                coordinates: origNode.coordinates,
                stationName: origNode.name,
              },
              {
                id: `lrt-dir-2-${Date.now()}`,
                stepNumber: 2,
                mode: 'LRT',
                instruction: `Tetap di dalam kereta layang melewati ${intermediateNodes.length} stasiun antara menuju ${destNode.name}.`,
                detail: 'Jalur layang bebas macet langsung hingga tujuan',
                durationOrDistance: `${rideMins} mnt`,
                coordinates: midNode.coordinates,
                stationName: midNode.name,
              },
              {
                id: `lrt-dir-3-${Date.now()}`,
                stepNumber: 3,
                mode: 'LRT',
                instruction: `Tiba langsung di ${destNode.name} dan keluar menuju akses lanjutan.`,
                detail: 'Tiba tepat di stasiun tujuan LRT Jabodebek',
                durationOrDistance: '2 mnt',
                coordinates: destNode.coordinates,
                stationName: destNode.name,
              },
            ],
          })
        );
      }
    }

    // 5. TransJakarta & JakLingko Ordered Corridors
    const roadCorridors: Array<{
      id: string;
      mode: 'TransJakarta' | 'JakLingko';
      lineName: string;
      stations: OrderedCorridorNode[];
      minsPerStop: number;
    }> = [
      { id: 'TJ-01', mode: 'TransJakarta', lineName: 'TransJakarta Koridor 1 (Blok M – Kota)', stations: TJ_KORIDOR_1_STATIONS, minsPerStop: 3 },
      { id: 'TJ-05', mode: 'TransJakarta', lineName: 'TransJakarta Koridor 5 (Kampung Melayu – Ancol)', stations: TJ_KORIDOR_5_STATIONS, minsPerStop: 3 },
      { id: 'TJ-5C', mode: 'TransJakarta', lineName: 'TransJakarta Koridor 5C (PGC – Monas)', stations: TJ_KORIDOR_5C_STATIONS, minsPerStop: 3 },
      { id: 'TJ-07', mode: 'TransJakarta', lineName: 'TransJakarta Koridor 7 (Kampung Melayu – Kampung Rambutan)', stations: TJ_KORIDOR_7_STATIONS, minsPerStop: 4 },
      { id: 'TJ-11', mode: 'TransJakarta', lineName: 'TransJakarta Koridor 11 (Pulo Gebang – Kampung Melayu)', stations: TJ_KORIDOR_11_STATIONS, minsPerStop: 3 },
      { id: 'JAK-106', mode: 'JakLingko', lineName: 'Mikrotrans JakLingko JAK-106 (Terminal Klender – Kampung Melayu)', stations: JAK_106_STATIONS, minsPerStop: 4 },
      { id: 'JAK-105', mode: 'JakLingko', lineName: 'Mikrotrans JakLingko JAK-105 (Stn. Tebet – Kampung Melayu – Rusun Cipinang Muara)', stations: JAK_105_STATIONS, minsPerStop: 5 },
      { id: 'JAK-102', mode: 'JakLingko', lineName: 'Mikrotrans JakLingko JAK-102 (Blok M – Lebak Bulus)', stations: JAK_102_STATIONS, minsPerStop: 5 },
      { id: 'JAK-34', mode: 'JakLingko', lineName: 'Mikrotrans JakLingko JAK-34 (Rawamangun – Klender)', stations: JAK_34_STATIONS, minsPerStop: 4 },
      { id: 'JAK-43B', mode: 'JakLingko', lineName: 'Mikrotrans JakLingko JAK-43B (Tongtek – Stn. Tebet)', stations: JAK_43B_STATIONS, minsPerStop: 4 },
      { id: 'JAK-02', mode: 'JakLingko', lineName: 'Mikrotrans JakLingko JAK-02 (Kampung Melayu – Duren Sawit)', stations: JAK_02_STATIONS, minsPerStop: 5 },
      { id: 'JAK-50', mode: 'JakLingko', lineName: 'Mikrotrans JakLingko JAK-50 (Kampung Melayu – Cibubur)', stations: JAK_50_STATIONS, minsPerStop: 7 },
    ];

    for (const corridor of roadCorridors) {
      const oIdx = findStationIndexInLine(originClean, corridor.stations, false);
      const dIdx = findStationIndexInLine(destClean, corridor.stations, false);
      if (oIdx !== -1 && dIdx !== -1 && oIdx !== dIdx) {
        const forward = oIdx < dIdx;
        const sliceStart = Math.min(oIdx, dIdx);
        const sliceEnd = Math.max(oIdx, dIdx);
        const segment = corridor.stations.slice(sliceStart, sliceEnd + 1);
        const orderedNodes = forward ? segment : [...segment].reverse();

        const origNode = orderedNodes[0];
        const destNode = orderedNodes[orderedNodes.length - 1];
        const intermediateNodes = orderedNodes.slice(1, -1);
        const midNode =
          intermediateNodes.length > 0
            ? intermediateNodes[Math.floor(intermediateNodes.length / 2)]
            : destNode;
        const totalMins = Math.max(6, (orderedNodes.length - 1) * corridor.minsPerStop);
        const leg1Mins = Math.max(2, Math.floor(totalMins * 0.45));
        const leg2Mins = Math.max(2, totalMins - leg1Mins - 2);
        const leg3Mins = 2;

        const intermediateText =
          intermediateNodes.length > 0
            ? `Tetap di dalam armada melewati secara berurutan: ${intermediateNodes.map((n) => n.name).join(' → ')}.`
            : `Perjalanan langsung satu rute menuju ${destNode.name}.`;

        candidates.push(
          synchronizeRouteDuration({
            id: corridor.id,
            mode: corridor.mode,
            origin: origNode.name,
            destination: destNode.name,
            status: 'Berjalan Lancar',
            eta: computeDynamicEtaWib(`${totalMins} Menit`, new Date()),
            currentLocation: origNode.name,
            totalDuration: `${totalMins} Menit`,
            durationMinutes: totalMins,
            modeCombination: `${corridor.mode} ${corridor.id}`,
            corridorName: `${corridor.lineName} — Rute Langsung`,
            pathCoordinates: orderedNodes.map((n) => n.coordinates),
            intermediateStops: intermediateNodes.map((n, idx) => ({
              name: n.name,
              coordinates: n.coordinates,
              mode: corridor.mode,
              order: idx + 1,
            })),
            steps: [
              {
                id: `${corridor.id.toLowerCase()}-1-${Date.now()}`,
                stepNumber: 1,
                mode: corridor.mode,
                instruction: `Naik ${corridor.lineName} langsung dari ${origNode.name} (Tanpa Transit).`,
                detail: `Berada di satu jalur koridor ${corridor.id} yang sama`,
                durationOrDistance: `${leg1Mins} mnt`,
                coordinates: origNode.coordinates,
                stationName: origNode.name,
              },
              {
                id: `${corridor.id.toLowerCase()}-2-${Date.now()}`,
                stepNumber: 2,
                mode: corridor.mode,
                instruction: intermediateText,
                detail: `Jalur berurutan sesuai koridor resmi ${corridor.id}`,
                durationOrDistance: `${leg2Mins} mnt`,
                coordinates: midNode.coordinates,
                stationName: midNode.name,
              },
              {
                id: `${corridor.id.toLowerCase()}-3-${Date.now()}`,
                stepNumber: 3,
                mode: corridor.mode,
                instruction: `Turun langsung di ${destNode.name} dan menuju titik tujuan akhir.`,
                detail: `Tiba di pemberhentian tujuan ${destNode.name}`,
                durationOrDistance: `${leg3Mins} mnt`,
                coordinates: destNode.coordinates,
                stationName: destNode.name,
              },
            ],
          })
        );
      }
    }

    if (candidates.length === 0) return [];

    // Deduplicate by mode+id and prioritize preferredMode if specified
    const seenIds = new Set<string>();
    const unique = candidates.filter((c) => {
      if (seenIds.has(c.id)) return false;
      seenIds.add(c.id);
      return true;
    });

    unique.sort((a, b) => {
      if (preferredMode !== 'ALL') {
        const aPref = a.mode === preferredMode ? 0 : 1;
        const bPref = b.mode === preferredMode ? 0 : 1;
        if (aPref !== bPref) return aPref - bPref;
      }
      return (a.durationMinutes ?? 30) - (b.durationMinutes ?? 30);
    });

    return unique;
  } catch {
    return [];
  }
}

/**
 * Builds a 100% Direct (Tanpa Transit) route when both origin and destination are on the same line
 */
export function tryBuildSameLineDirectRoute(
  originClean: string,
  destClean: string,
  preferredMode: TransportMode | 'ALL' = 'ALL'
): TransitRoute | null {
  try {
    const matches = tryBuildSameLineRouteOptions(originClean, destClean, preferredMode);
    if (matches.length === 0) return null;
    if (preferredMode !== 'ALL') {
      const exactMode = matches.find((m) => m.mode === preferredMode);
      if (exactMode) return exactMode;
    }
    return matches[0];
  } catch {
    return null;
  }
}

/**
 * Helper to detect if a query string refers to a local non-BRT area, street, school, or housing complex
 */
function isLocalFirstLastMileArea(placeName: string): boolean {
  const p = placeName.toLowerCase();
  return (
    p.includes('pahlawan revolusi') ||
    p.includes('pondok bambu') ||
    p.includes('duren sawit') ||
    p.includes('pondok kelapa') ||
    p.includes('cipinang muara') ||
    p.includes('sman') ||
    p.includes('smkn') ||
    p.includes('smpn') ||
    p.includes('sekolah') ||
    p.includes('universitas') ||
    p.includes('kampus') ||
    p.includes('komplek') ||
    p.includes('perumahan') ||
    p.includes('gang') ||
    p.includes('jl.') ||
    p.includes('jalan')
  );
}

/**
 * Resolves coordinates and nearest transit hub for any Jabodetabek location
 */
function resolveLocationHub(placeName: string): {
  coord: [number, number];
  hubName: string;
  hubCoord: [number, number];
  feederName: string;
  matchedKnown: boolean;
} {
  const p = placeName.toLowerCase();

  if (
    p.includes('pahlawan revolusi') ||
    p.includes('pondok bambu') ||
    p.includes('duren sawit') ||
    p.includes('pondok kelapa') ||
    p.includes('sman 71')
  ) {
    return {
      coord: [-6.22850, 106.89695],
      hubName: 'Stn. Klender / Halte Flyover Klender',
      hubCoord: [-6.21330, 106.89950],
      feederName: 'Mikrotrans JakLingko JAK-106 / JAK-35 atau Angkot M31',
      matchedKnown: true,
    };
  }

  if (p.includes('bekasi')) {
    return {
      coord: [-6.23615, 106.99945],
      hubName: 'Stn. Bekasi',
      hubCoord: [-6.23615, 106.99945],
      feederName: 'KRL Commuter Line Cikarang Line / TransBeken',
      matchedKnown: true,
    };
  }

  if (p.includes('cipinang')) {
    return {
      coord: [-6.21435, 106.88255],
      hubName: 'Halte Flyover Cipinang',
      hubCoord: [-6.21435, 106.88255],
      feederName: 'TransJakarta Koridor 11 / Mikrotrans JAK-74',
      matchedKnown: true,
    };
  }

  if (p.includes('kampung melayu') || p.includes('jatinegara') || p.includes('matraman')) {
    return {
      coord: p.includes('kampung melayu') ? [-6.22425, 106.86685] : [-6.21515, 106.87025],
      hubName: p.includes('kampung melayu') ? 'Halte Kampung Melayu' : 'Stn. Jatinegara / Halte Kampung Melayu',
      hubCoord: p.includes('kampung melayu') ? [-6.22425, 106.86685] : [-6.21515, 106.87025],
      feederName: 'Mikrotrans JakLingko JAK-41 / JAK-42',
      matchedKnown: true,
    };
  }

  if (p.includes('pulo gebang') || p.includes('cakung')) {
    return {
      coord: [-6.21930, 106.95245],
      hubName: 'Stn. Cakung / Terminal Pulo Gebang',
      hubCoord: [-6.21930, 106.95245],
      feederName: 'Mikrotrans JakLingko JAK-27 / JAK-100',
      matchedKnown: true,
    };
  }

  if (p.includes('kelapa gading') || p.includes('boulevard') || p.includes('kelapa nias') || p.includes('sunter')) {
    return {
      coord: [-6.15782, 106.90552],
      hubName: 'Halte Kelapa Gading Boulevard',
      hubCoord: [-6.15782, 106.90552],
      feederName: 'Mikrotrans JakLingko JAK-60 / JAK-61',
      matchedKnown: true,
    };
  }

  if (p.includes('monas') || p.includes('gambir') || p.includes('medan merdeka') || p.includes('senen')) {
    return {
      coord: [-6.17635, 106.82290],
      hubName: 'Halte Monas',
      hubCoord: [-6.17635, 106.82290],
      feederName: 'TransJakarta Koridor 1 & 5C / JAK-10',
      matchedKnown: true,
    };
  }

  if (p.includes('kota tua') || p.includes('jakarta kota') || p.includes('harmoni') || p.includes('glodok')) {
    return {
      coord: p.includes('harmoni') ? [-6.16562, 106.82042] : [-6.13762, 106.81462],
      hubName: p.includes('harmoni') ? 'Halte Harmoni' : 'Stn. Jakarta Kota / Halte Kota Tua',
      hubCoord: p.includes('harmoni') ? [-6.16562, 106.82042] : [-6.13762, 106.81462],
      feederName: 'TransJakarta Koridor 1 / Mikrotrans JAK-10',
      matchedKnown: true,
    };
  }

  if (p.includes('lebak bulus') || p.includes('pondok indah') || p.includes('fatmawati')) {
    return {
      coord: [-6.28920, 106.77450],
      hubName: 'Stn. MRT Lebak Bulus Grab',
      hubCoord: [-6.28920, 106.77450],
      feederName: 'Mikrotrans JakLingko JAK-102 / MRT Jakarta',
      matchedKnown: true,
    };
  }

  if (p.includes('tebet') || p.includes('tongtek') || p.includes('bukit duri')) {
    return {
      coord: [-6.22610, 106.85830],
      hubName: 'Stn. Tebet',
      hubCoord: [-6.22610, 106.85830],
      feederName: 'Mikrotrans JakLingko JAK-105 / JAK-43B',
      matchedKnown: true,
    };
  }

  if (p.includes('rawamangun') || p.includes('velodrome') || p.includes('pemuda')) {
    return {
      coord: [-6.19720, 106.88910],
      hubName: 'Terminal Rawamangun',
      hubCoord: [-6.19720, 106.88910],
      feederName: 'Mikrotrans JakLingko JAK-34 / JAK-35',
      matchedKnown: true,
    };
  }

  if (p.includes('ancol') || p.includes('gunung sahari') || p.includes('pademangan')) {
    return {
      coord: [-6.12590, 106.83640],
      hubName: 'Halte Ancol',
      hubCoord: [-6.12590, 106.83640],
      feederName: 'TransJakarta Koridor 5',
      matchedKnown: true,
    };
  }

  if (p.includes('kampung rambutan') || p.includes('pasar induk') || p.includes('kramat jati') || p.includes('pgc')) {
    return {
      coord: p.includes('pgc') || p.includes('kramat jati') ? [-6.26180, 106.86620] : [-6.30935, 106.88245],
      hubName: p.includes('pgc') ? 'PGC Cililitan' : 'Halte Kampung Rambutan',
      hubCoord: p.includes('pgc') ? [-6.26180, 106.86620] : [-6.30935, 106.88245],
      feederName: 'TransJakarta Koridor 7 / JakLingko JAK-50',
      matchedKnown: true,
    };
  }

  if (p.includes('cibubur') || p.includes('harjamukti')) {
    return {
      coord: [-6.37380, 106.89620],
      hubName: 'Stn. LRT Harjamukti',
      hubCoord: [-6.37380, 106.89620],
      feederName: 'LRT Jabodebek Lin Cibubur / JakLingko JAK-50',
      matchedKnown: true,
    };
  }

  if (p.includes('blok m') || p.includes('senayan')) {
    return {
      coord: [-6.24350, 106.80160],
      hubName: 'Blok M',
      hubCoord: [-6.24350, 106.80160],
      feederName: 'MRT Jakarta / TransJakarta Koridor 1 / JAK-102',
      matchedKnown: true,
    };
  }

  const matchedStation = JAKARTA_STATIONS.find(
    (s) => s.name.toLowerCase().includes(p) || p.includes(s.name.toLowerCase())
  );

  if (matchedStation) {
    return {
      coord: matchedStation.coordinates,
      hubName: matchedStation.name,
      hubCoord: matchedStation.coordinates,
      feederName: 'Mikrotrans JakLingko / Koridor TransJakarta Terdekat',
      matchedKnown: true,
    };
  }

  return {
    coord: [-6.20242, 106.82342],
    hubName: 'Halte Dukuh Atas / Stn. Sudirman',
    hubCoord: [-6.20242, 106.82342],
    feederName: 'Mikrotrans JakLingko / Koridor Utama Jabodetabek',
    matchedKnown: false,
  };
}

/**
 * Helper for dedicated JakLingko & KRL transit flow between Stn. Jatinegara / Stn. Klender and Stn. Tebet
 */
function buildJatinegaraOrKlenderToTebetOptions(
  originClean: string,
  destClean: string,
  selectedMode: TransportMode | 'ALL'
): TransitRoute[] | null {
  const oLower = originClean.toLowerCase();
  const dLower = destClean.toLowerCase();

  const isOrigEast =
    oLower.includes('jatinegara') ||
    oLower.includes('klender') ||
    oLower.includes('cipinang') ||
    oLower.includes('pasar enjo');
  const isDestEast =
    dLower.includes('jatinegara') ||
    dLower.includes('klender') ||
    dLower.includes('cipinang') ||
    dLower.includes('pasar enjo');

  const isOrigTebet = oLower.includes('tebet');
  const isDestTebet = dLower.includes('tebet');

  if (!((isOrigEast && isDestTebet) || (isOrigTebet && isDestEast))) {
    return null;
  }

  const forwardToTebet = isDestTebet;
  const eastLabel = forwardToTebet ? originClean : destClean;
  const eastLower = eastLabel.toLowerCase();
  const startsFromKlender = eastLower.includes('klender');
  const eastCoord: [number, number] = startsFromKlender
    ? [-6.21355, 106.89918]
    : eastLower.includes('cipinang')
    ? [-6.21435, 106.88255]
    : [-6.21515, 106.87025];

  const jak106LegMins = startsFromKlender ? 14 : 8;
  const walkMins = 2;
  const jak105LegMins = 10;

  const jaklingkoPath: [number, number][] = forwardToTebet
    ? [
        eastCoord,
        ...(startsFromKlender ? [[-6.21435, 106.88255] as [number, number], [-6.21515, 106.87025] as [number, number]] : []),
        [-6.21950, 106.86790],
        [-6.22425, 106.86685],
        [-6.22490, 106.86220],
        [-6.22610, 106.85830],
      ]
    : [
        [-6.22610, 106.85830],
        [-6.22490, 106.86220],
        [-6.22425, 106.86685],
        [-6.21950, 106.86790],
        ...(startsFromKlender ? [[-6.21515, 106.87025] as [number, number], [-6.21435, 106.88255] as [number, number]] : []),
        eastCoord,
      ];

  const jaklingkoStops: RouteStop[] = forwardToTebet
    ? [
        ...(startsFromKlender
          ? [
              { name: 'Halte Flyover Cipinang', coordinates: [-6.21435, 106.88255] as [number, number], mode: 'JakLingko' as const, order: 1 },
              { name: 'Stn. Jatinegara', coordinates: [-6.21515, 106.87025] as [number, number], mode: 'JakLingko' as const, order: 2 },
            ]
          : []),
        { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], mode: 'JakLingko', order: 3 },
        { name: 'Jl. KH Abdullah Syafei (Kampung Melayu Kecil)', coordinates: [-6.22490, 106.86220], mode: 'JakLingko', order: 4 },
      ]
    : [
        { name: 'Jl. KH Abdullah Syafei (Kampung Melayu Kecil)', coordinates: [-6.22490, 106.86220], mode: 'JakLingko', order: 1 },
        { name: 'Halte Kampung Melayu', coordinates: [-6.22425, 106.86685], mode: 'JakLingko', order: 2 },
        ...(startsFromKlender
          ? [
              { name: 'Stn. Jatinegara', coordinates: [-6.21515, 106.87025] as [number, number], mode: 'JakLingko' as const, order: 3 },
              { name: 'Halte Flyover Cipinang', coordinates: [-6.21435, 106.88255] as [number, number], mode: 'JakLingko' as const, order: 4 },
            ]
          : []),
      ];

  const jaklingkoSteps: TransitStep[] = forwardToTebet
    ? [
        {
          id: `jak-jt-1-${Date.now()}`,
          stepNumber: 1,
          mode: 'JakLingko',
          instruction: `Naik Mikrotrans JakLingko JAK-106 dari ${eastLabel}${startsFromKlender ? ' melewati Stn. Jatinegara' : ''} menuju Terminal Kampung Melayu.`,
          detail: 'Rute resmi JAK-106 menuju simpul transfer Terminal Kampung Melayu',
          durationOrDistance: `${jak106LegMins} mnt`,
          coordinates: eastCoord,
          stationName: eastLabel,
        },
        {
          id: `jak-jt-2-${Date.now()}`,
          stepNumber: 2,
          mode: 'Jalan Kaki',
          instruction: 'Turun di area Terminal Kampung Melayu dan lakukan jalan penghubung singkat 120 meter ke titik tunggu Mikrotrans JAK-105.',
          detail: 'Transit singkat dan langsung di area Terminal Kampung Melayu',
          durationOrDistance: `120m · ${walkMins} mnt`,
          coordinates: [-6.22425, 106.86685],
          stationName: 'Halte Kampung Melayu',
        },
        {
          id: `jak-jt-3-${Date.now()}`,
          stepNumber: 3,
          mode: 'JakLingko',
          instruction: 'Naik Mikrotrans JakLingko JAK-105 menyusuri Jl. KH Abdullah Syafei hingga tiba di Stn. Tebet.',
          detail: 'Turun langsung di area Stn. Tebet',
          durationOrDistance: `${jak105LegMins} mnt`,
          coordinates: [-6.22610, 106.85830],
          stationName: 'Stn. Tebet',
        },
      ]
    : [
        {
          id: `jak-tj-1-${Date.now()}`,
          stepNumber: 1,
          mode: 'JakLingko',
          instruction: 'Naik Mikrotrans JakLingko JAK-105 dari Stn. Tebet menuju Terminal Kampung Melayu.',
          detail: 'Menyusuri Jl. KH Abdullah Syafei & Bukit Duri',
          durationOrDistance: `${jak105LegMins} mnt`,
          coordinates: [-6.22610, 106.85830],
          stationName: 'Stn. Tebet',
        },
        {
          id: `jak-tj-2-${Date.now()}`,
          stepNumber: 2,
          mode: 'Jalan Kaki',
          instruction: 'Turun di area Terminal Kampung Melayu dan jalan penghubung singkat 120 meter menuju titik naik Mikrotrans JAK-106.',
          detail: 'Transit singkat antar-armada Mikrotrans di Terminal Kampung Melayu',
          durationOrDistance: `120m · ${walkMins} mnt`,
          coordinates: [-6.22425, 106.86685],
          stationName: 'Halte Kampung Melayu',
        },
        {
          id: `jak-tj-3-${Date.now()}`,
          stepNumber: 3,
          mode: 'JakLingko',
          instruction: `Naik Mikrotrans JakLingko JAK-106 dari Kampung Melayu menuju ${eastLabel}.`,
          detail: 'Melewati Jatinegara Timur & koridor Bekasi Timur Raya',
          durationOrDistance: `${jak106LegMins} mnt`,
          coordinates: eastCoord,
          stationName: eastLabel,
        },
      ];

  const jaklingkoRoute = synchronizeRouteDuration({
    id: 'JAK-106·105',
    mode: 'JakLingko',
    origin: originClean,
    destination: destClean,
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib(`${jak106LegMins + walkMins + jak105LegMins} Menit`, new Date()),
    currentLocation: 'Halte Kampung Melayu',
    totalDuration: `${jak106LegMins + walkMins + jak105LegMins} Menit`,
    durationMinutes: jak106LegMins + walkMins + jak105LegMins,
    modeCombination: 'JakLingko JAK-106 + JAK-105',
    corridorName: `Alur JakLingko Kampung Melayu (JAK-106 → Kampung Melayu → JAK-105)`,
    pathCoordinates: jaklingkoPath,
    intermediateStops: jaklingkoStops,
    steps: jaklingkoSteps,
  });

  if (selectedMode === 'JakLingko') {
    return [{ ...jaklingkoRoute, isFastest: true }];
  }

  // KRL Commuter Line via Stn. Manggarai (fastest rail transfer)
  const krlLeg1Mins = startsFromKlender ? 10 : 6;
  const krlTransferMins = 3;
  const krlLeg2Mins = 4;

  const krlRoute = synchronizeRouteDuration({
    id: 'KRL-MGR·TBT',
    mode: 'KRL',
    origin: originClean,
    destination: destClean,
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib(`${krlLeg1Mins + krlTransferMins + krlLeg2Mins} Menit`, new Date()),
    currentLocation: 'Stn. Manggarai',
    totalDuration: `${krlLeg1Mins + krlTransferMins + krlLeg2Mins} Menit`,
    durationMinutes: krlLeg1Mins + krlTransferMins + krlLeg2Mins,
    modeCombination: 'KRL Cikarang + KRL Bogor',
    corridorName: `KRL Commuter Line via Stn. Manggarai (${originClean} → Manggarai → ${destClean})`,
    pathCoordinates: forwardToTebet
      ? [eastCoord, [-6.21515, 106.87025], [-6.20992, 106.85022], [-6.22610, 106.85830]]
      : [[-6.22610, 106.85830], [-6.20992, 106.85022], [-6.21515, 106.87025], eastCoord],
    intermediateStops: [
      ...(startsFromKlender
        ? [{ name: 'Stn. Jatinegara', coordinates: [-6.21515, 106.87025] as [number, number], mode: 'KRL' as const, order: 1 }]
        : []),
      { name: 'Stn. Manggarai', coordinates: [-6.20992, 106.85022], mode: 'KRL', order: 2 },
    ],
    steps: forwardToTebet
      ? [
          {
            id: `krl-jt-1-${Date.now()}`,
            stepNumber: 1,
            mode: 'KRL',
            instruction: `Naik KRL Cikarang Line dari ${eastLabel} menuju Stn. Manggarai.`,
            detail: 'Perjalanan rel bebas macet menuju stasiun sentral Manggarai',
            durationOrDistance: `${krlLeg1Mins} mnt`,
            coordinates: eastCoord,
            stationName: eastLabel,
          },
          {
            id: `krl-jt-2-${Date.now()}`,
            stepNumber: 2,
            mode: 'KRL',
            instruction: 'Transit pindah peron di Stn. Manggarai menuju jalur KRL Bogor Line (arah Depok / Bogor).',
            detail: 'Transfer antar-peron langsung di dalam Stn. Manggarai',
            durationOrDistance: `Transit ${krlTransferMins} mnt`,
            coordinates: [-6.20992, 106.85022],
            stationName: 'Stn. Manggarai',
          },
          {
            id: `krl-jt-3-${Date.now()}`,
            stepNumber: 3,
            mode: 'KRL',
            instruction: 'Naik KRL Bogor Line 1 stasiun dan turun langsung di Stn. Tebet.',
            detail: 'Tiba tepat di Stn. Tebet',
            durationOrDistance: `${krlLeg2Mins} mnt`,
            coordinates: [-6.22610, 106.85830],
            stationName: 'Stn. Tebet',
          },
        ]
      : [
          {
            id: `krl-tj-1-${Date.now()}`,
            stepNumber: 1,
            mode: 'KRL',
            instruction: 'Naik KRL Bogor Line dari Stn. Tebet menuju Stn. Manggarai.',
            detail: '1 stasiun langsung menuju Stn. Manggarai',
            durationOrDistance: `${krlLeg2Mins} mnt`,
            coordinates: [-6.22610, 106.85830],
            stationName: 'Stn. Tebet',
          },
          {
            id: `krl-tj-2-${Date.now()}`,
            stepNumber: 2,
            mode: 'KRL',
            instruction: 'Transit pindah peron di Stn. Manggarai ke jalur KRL Cikarang Line (arah Bekasi / Cikarang).',
            detail: 'Transfer resmi di dalam Stn. Manggarai',
            durationOrDistance: `Transit ${krlTransferMins} mnt`,
            coordinates: [-6.20992, 106.85022],
            stationName: 'Stn. Manggarai',
          },
          {
            id: `krl-tj-3-${Date.now()}`,
            stepNumber: 3,
            mode: 'KRL',
            instruction: `Naik KRL Cikarang Line dan turun di ${eastLabel}.`,
            detail: 'Tiba di stasiun tujuan akhir',
            durationOrDistance: `${krlLeg1Mins} mnt`,
            coordinates: eastCoord,
            stationName: eastLabel,
          },
        ],
  });

  const combinedOptions = [krlRoute, jaklingkoRoute].sort(
    (a, b) => (a.durationMinutes ?? 30) - (b.durationMinutes ?? 30)
  );
  return combinedOptions.map((opt, idx) => ({
    ...opt,
    isFastest: idx === 0,
  }));
}

/**
 * Computes a clean, direct, non-looping Jabodetabek transit route:
 * - Same-Line Rail / TransJakarta / JakLingko -> 100% Direct passing ordered intermediate stations!
 * - Specific smart transfers (e.g. Jatinegara/Klender <-> Tebet via JAK-106 + Kampung Melayu + JAK-105)
 * - Fallback connected route that never returns empty or fails.
 */
export function buildCustomRoute(
  originInput: string,
  destinationInput: string,
  selectedMode: TransportMode | 'ALL'
): TransitRoute {
  const originClean = dedupeParentheticalName(
    formatPlaceNameTitleCase((originInput || '').trim() || 'Stn. Jatinegara')
  );
  const destClean = dedupeParentheticalName(
    formatPlaceNameTitleCase((destinationInput || '').trim() || 'Stn. Bekasi')
  );
  const oLower = originClean.toLowerCase();
  const dLower = destClean.toLowerCase();

  // 0. Check Jatinegara/Klender <-> Tebet rule first when JakLingko is requested or multi-modal
  const jatinegaraTebetOptions = buildJatinegaraOrKlenderToTebetOptions(
    originClean,
    destClean,
    selectedMode
  );
  if (jatinegaraTebetOptions && jatinegaraTebetOptions.length > 0) {
    if (selectedMode === 'JakLingko') {
      return jatinegaraTebetOptions[0];
    }
    return jatinegaraTebetOptions[0];
  }

  // 0b. PRIORITY 1: Check if Origin & Destination are on the SAME Line -> Return DIRECT ROUTE
  const sameLineDirectRoute = tryBuildSameLineDirectRoute(
    originClean,
    destClean,
    selectedMode
  );
  if (sameLineDirectRoute) {
    return synchronizeRouteDuration(sameLineDirectRoute);
  }

  // 1. Cipinang <-> Jl. Pahlawan Revolusi / Pondok Bambu / Duren Sawit
  if (
    (oLower.includes('cipinang') &&
      (dLower.includes('pahlawan revolusi') ||
        dLower.includes('pondok bambu') ||
        dLower.includes('duren sawit') ||
        dLower.includes('pondok kelapa'))) ||
    ((oLower.includes('pahlawan revolusi') ||
      oLower.includes('pondok bambu') ||
      oLower.includes('duren sawit')) &&
      dLower.includes('cipinang'))
  ) {
    const isFromCipinang = oLower.includes('cipinang');
    const coords = isFromCipinang
      ? NETWORK_CORRIDORS.cipinangToPahlawanRevolusi.coordinates
      : [...NETWORK_CORRIDORS.cipinangToPahlawanRevolusi.coordinates].reverse();

    const steps: TransitStep[] = isFromCipinang
      ? CIPINANG_TO_PAHLAWAN_REVOLUSI_STEPS
      : [
          {
            id: 'rev-cpr-1',
            stepNumber: 1,
            mode: 'JakLingko',
            instruction: `Naik Mikrotrans JakLingko JAK-106 dari ${originClean} menyusuri Jl. Pahlawan Revolusi.`,
            detail: 'Menuju arah utara ke Simpang Flyover Klender / Stn. Klender',
            durationOrDistance: '8 mnt',
            coordinates: [-6.22850, 106.89695],
            stationName: originClean,
          },
          {
            id: 'rev-cpr-2',
            stepNumber: 2,
            mode: 'TransJakarta',
            instruction:
              'Transit di Halte Flyover Klender, lalu naik TransJakarta Koridor 11 (arah Kampung Melayu).',
            detail: 'Menyusuri Jl. I Gusti Ngurah Rai & Jl. Bekasi Timur Raya',
            durationOrDistance: '5 mnt (2 halte)',
            coordinates: [-6.21330, 106.89950],
            stationName: 'Stn. Klender / Halte Flyover Klender',
          },
          {
            id: 'rev-cpr-3',
            stepNumber: 3,
            mode: 'Jalan Kaki',
            instruction: `Turun di ${destClean}, lanjut Jalan Kaki 100 meter menuju titik tujuan.`,
            detail: 'Tiba tepat di lokasi tujuan',
            durationOrDistance: '100m · 2 mnt',
            coordinates: [-6.21435, 106.88255],
            stationName: destClean,
          },
        ];

    return synchronizeRouteDuration({
      id: 'TJ-11·JAK106',
      mode: 'Multi-Moda',
      origin: originClean,
      destination: destClean,
      status: 'Berjalan Lancar',
      eta: computeDynamicEtaWib('16 Menit', new Date()),
      currentLocation: 'Stn. Klender / Halte Flyover Klender',
      totalDuration: '16 Menit',
      durationMinutes: 16,
      modeCombination: 'TransJakarta 11 + JakLingko JAK-106',
      corridorName: `Koridor 11 & Mikrotrans JAK-106 (${originClean} → ${destClean})`,
      pathCoordinates: coords,
      steps,
      intermediateStops: [
        { name: 'Halte Cipinang Indah', coordinates: [-6.21390, 106.89020], mode: 'TransJakarta', order: 1 },
        { name: 'Titik Henti Pondok Bambu (JAK-106)', coordinates: [-6.22120, 106.89810], mode: 'JakLingko', order: 2 },
      ],
    });
  }

  // 2. Cipinang / Klender / Pulo Gebang -> Monas / Gambir / Balai Kota (Koridor 11 + 5C)
  if (
    (oLower.includes('cipinang') ||
      oLower.includes('klender') ||
      oLower.includes('pulo gebang')) &&
    (dLower.includes('monas') || dLower.includes('gambir') || dLower.includes('senen'))
  ) {
    return synchronizeRouteDuration({
      id: 'TJ-11·5C',
      mode: 'TransJakarta',
      origin: originClean,
      destination: destClean,
      status: 'Berjalan Lancar',
      eta: computeDynamicEtaWib('37 Menit', new Date()),
      currentLocation: 'Halte Kampung Melayu',
      totalDuration: '37 Menit',
      durationMinutes: 37,
      modeCombination: 'TransJakarta Koridor 11 + 5C',
      corridorName: `Integrasi Koridor 11 & 5C (${originClean} → ${destClean})`,
      pathCoordinates: NETWORK_CORRIDORS.tjCipinangMonas.coordinates,
      steps: CIPINANG_TO_MONAS_STEPS,
      intermediateStops: [
        { name: 'Halte Pasar Enjo', coordinates: [-6.21490, 106.87720], mode: 'TransJakarta', order: 1 },
        { name: 'Stn. Jatinegara', coordinates: [-6.21515, 106.87025], mode: 'TransJakarta', order: 2 },
        { name: 'Halte Matraman Baru', coordinates: [-6.21280, 106.86035], mode: 'TransJakarta', order: 3 },
        { name: 'Halte Salemba Carolus', coordinates: [-6.19790, 106.85225], mode: 'TransJakarta', order: 4 },
        { name: 'Halte Pal Putih', coordinates: [-6.18280, 106.84420], mode: 'TransJakarta', order: 5 },
        { name: 'Halte Senen Sentral', coordinates: [-6.17720, 106.84145], mode: 'TransJakarta', order: 6 },
        { name: 'Halte Kwitang', coordinates: [-6.18030, 106.83710], mode: 'TransJakarta', order: 7 },
        { name: 'Halte Balai Kota', coordinates: [-6.18115, 106.82780], mode: 'TransJakarta', order: 8 },
      ],
    });
  }

  // 3. Cipinang / Pulo Gebang / Klender / Kampung Melayu -> Blok M / Senayan
  if (
    (oLower.includes('cipinang') ||
      oLower.includes('pulo gebang') ||
      oLower.includes('klender') ||
      oLower.includes('kampung melayu') ||
      oLower.includes('jatinegara')) &&
    (dLower.includes('blok m') || dLower.includes('senayan'))
  ) {
    return synchronizeRouteDuration({
      id: 'TJ-11B',
      mode: 'Multi-Moda',
      origin: originClean,
      destination: destClean,
      status: 'Berjalan Lancar',
      eta: computeDynamicEtaWib('41 Menit', new Date()),
      currentLocation: 'Halte Kampung Melayu',
      totalDuration: '41 Menit',
      durationMinutes: 41,
      modeCombination: 'TransJakarta 11 + KRL + MRT',
      corridorName: `Rute Terpadu Koridor 11, KRL & MRT (${originClean} → ${destClean})`,
      pathCoordinates: NETWORK_CORRIDORS.tjCipinangBlokM.coordinates,
      steps: CIPINANG_TO_BLOK_M_STEPS,
      approachStops: [
        { name: 'Stn. Klender / Halte Flyover Klender', coordinates: [-6.21355, 106.89918], mode: 'TransJakarta', order: -2 },
        { name: 'Halte Cipinang Indah', coordinates: [-6.21390, 106.89020], mode: 'TransJakarta', order: -1 },
      ],
      intermediateStops: INITIAL_SAVED_ROUTES.find((r) => r.id === 'TJ-01')?.intermediateStops,
    });
  }

  // 4. General Dynamic Jabodetabek Route with Official Transit Hub Selection & Clean Naming
  const origInfo = resolveLocationHub(originClean);
  const destInfo = resolveLocationHub(destClean);
  const effectiveMode: TransportMode =
    selectedMode === 'ALL' ? 'Multi-Moda' : selectedMode;

  const isDestLocal = isLocalFirstLastMileArea(destClean);
  const isOrigLocal = isLocalFirstLastMileArea(originClean);

  const transitHub = selectOptimalTransitHub(oLower, dLower, origInfo, destInfo);
  const origLabel = formatHubLabel(origInfo.hubName, originClean);
  const destLabel = formatHubLabel(destInfo.hubName, destClean);

  const steps: TransitStep[] = [
    {
      id: `dyn-1-${Date.now()}`,
      stepNumber: 1,
      mode: isOrigLocal ? 'JakLingko' : transitHub.primaryMode,
      instruction: isOrigLocal
        ? `Naik ${origInfo.feederName} dari ${originClean} menuju simpul utama ${origInfo.hubName}.`
        : `Naik ${transitHub.firstLegCorridor} dari ${origLabel} menyusuri jalur utama.`,
      detail: `Keberangkatan awal dari ${originClean} menuju titik transit resmi`,
      durationOrDistance: '12 mnt',
      coordinates: origInfo.coord,
      stationName: originClean,
    },
    {
      id: `dyn-2-${Date.now()}`,
      stepNumber: 2,
      mode: transitHub.secondLegMode,
      instruction: `Transit resmi di ${transitHub.hubName}, lalu pindah ke ${transitHub.secondLegCorridor} menuju ${destInfo.hubName}.`,
      detail: `${transitHub.transferNote}`,
      durationOrDistance: '16 mnt',
      coordinates: transitHub.coordinates,
      stationName: transitHub.hubName,
    },
    {
      id: `dyn-3-${Date.now()}`,
      stepNumber: 3,
      mode: isDestLocal ? 'Jalan Kaki' : transitHub.secondLegMode,
      instruction: isDestLocal
        ? `Turun di ${destInfo.hubName}, sambung ${destInfo.feederName} lalu jalan kaki singkat menuju ${destClean}.`
        : `Tiba di ${destLabel}, lanjut jalan kaki singkat keluar halte/stasiun menuju titik tujuan.`,
      detail: `Sambungan akhir menuju ${destClean}`,
      durationOrDistance: isDestLocal ? '150m · 3 mnt' : '100m · 2 mnt',
      coordinates: destInfo.coord,
      stationName: destClean,
    },
  ];

  return synchronizeRouteDuration({
    id: transitHub.routeCode,
    mode: selectedMode === 'ALL' ? 'Multi-Moda' : effectiveMode,
    origin: originClean,
    destination: destClean,
    status: 'Berjalan Lancar',
    eta: computeDynamicEtaWib('30 Menit', new Date()),
    currentLocation: transitHub.hubName,
    totalDuration: '30 Menit',
    durationMinutes: 30,
    modeCombination: `${transitHub.primaryMode} + ${transitHub.secondLegMode}`,
    corridorName: `Rute Transit ${transitHub.hubName} (${originClean} → ${destClean})`,
    pathCoordinates: [origInfo.coord, transitHub.coordinates, destInfo.coord],
    steps,
  });
}

/**
 * Async real-time route builder with full try-catch anti-error fallback
 */
export async function buildCustomRouteAsync(
  originInput: string,
  destinationInput: string,
  selectedMode: TransportMode | 'ALL'
): Promise<TransitRoute> {
  const originClean = dedupeParentheticalName(
    formatPlaceNameTitleCase((originInput || '').trim() || 'Stn. Jatinegara')
  );
  const destClean = dedupeParentheticalName(
    formatPlaceNameTitleCase((destinationInput || '').trim() || 'Stn. Bekasi')
  );

  try {
    const specialTransfer = buildJatinegaraOrKlenderToTebetOptions(
      originClean,
      destClean,
      selectedMode
    );
    if (specialTransfer && specialTransfer.length > 0) {
      return specialTransfer[0];
    }

    const sameLineDirectRoute = tryBuildSameLineDirectRoute(
      originClean,
      destClean,
      selectedMode
    );
    if (sameLineDirectRoute) {
      return synchronizeRouteDuration(sameLineDirectRoute);
    }

    const baseRoute = buildCustomRoute(originClean, destClean, selectedMode);
    const origResolved = resolveLocationHub(originClean);
    const destResolved = resolveLocationHub(destClean);

    const [geoOrigin, geoDest] = await Promise.all([
      origResolved.matchedKnown
        ? Promise.resolve(null)
        : geocodeJabodetabekPlace(originClean).catch(() => null),
      destResolved.matchedKnown
        ? Promise.resolve(null)
        : geocodeJabodetabekPlace(destClean).catch(() => null),
    ]);

    const updatedSteps = baseRoute.steps.map((step, idx) => {
      if (idx === 0 && geoOrigin) {
        return { ...step, coordinates: geoOrigin.coord };
      }
      if (idx === baseRoute.steps.length - 1 && geoDest) {
        return { ...step, coordinates: geoDest.coord };
      }
      return step;
    });

    let waypoints = baseRoute.pathCoordinates;
    if (geoOrigin || geoDest) {
      const startPt = geoOrigin ? geoOrigin.coord : updatedSteps[0].coordinates;
      const endPt = geoDest ? geoDest.coord : updatedSteps[updatedSteps.length - 1].coordinates;
      const reEvaluatedHub = selectOptimalTransitHub(
        originClean.toLowerCase(),
        destClean.toLowerCase(),
        { coord: startPt, hubName: origResolved.hubName },
        { coord: endPt, hubName: destResolved.hubName }
      );
      waypoints = [startPt, reEvaluatedHub.coordinates, endPt];
      if (updatedSteps.length === 3) {
        updatedSteps[1] = {
          ...updatedSteps[1],
          coordinates: reEvaluatedHub.coordinates,
          stationName: reEvaluatedHub.hubName,
          instruction: `Transit resmi di ${reEvaluatedHub.hubName}, lalu lanjut menuju ${destClean}.`,
          detail: reEvaluatedHub.transferNote,
        };
      }
    }

    const profile =
      baseRoute.mode === 'Jalan Kaki' || selectedMode === 'Jalan Kaki'
        ? 'foot'
        : 'driving';

    const snapped = await fetchRealtimeRoadRoute(waypoints, profile).catch(() => ({
      coordinates: waypoints,
      distanceMeters: 0,
      durationSeconds: 0,
      isRealtimeSnapped: false,
    }));

    let targetMinutes = baseRoute.durationMinutes || 30;
    if (snapped.isRealtimeSnapped && snapped.durationSeconds > 0) {
      targetMinutes = Math.max(6, Math.round((snapped.durationSeconds / 60) * 1.15));
    }

    const intermediateStops =
      baseRoute.intermediateStops && baseRoute.intermediateStops.length > 0
        ? baseRoute.intermediateStops
        : extractStopsAlongPath(snapped.coordinates, updatedSteps);

    const synced = synchronizeRouteDuration(
      {
        ...baseRoute,
        pathCoordinates: snapped.coordinates.length > 1 ? snapped.coordinates : waypoints,
        steps: updatedSteps,
        intermediateStops,
      },
      targetMinutes
    );

    return {
      ...synced,
      eta: computeDynamicEtaWib(synced.totalDuration, new Date()),
    };
  } catch {
    return synchronizeRouteDuration(
      buildCustomRoute(originClean, destClean, selectedMode)
    );
  }
}

/**
 * Generates 2–3 multi-modal route combinations for any Jabodetabek Origin → Destination
 * and explicitly marks the fastest route with `isFastest: true` ("Rute Tercepat").
 */
export async function buildRouteOptionsAsync(
  originInput: string,
  destinationInput: string,
  selectedMode: TransportMode | 'ALL'
): Promise<TransitRoute[]> {
  const originClean = dedupeParentheticalName(
    formatPlaceNameTitleCase((originInput || '').trim() || 'Stn. Jatinegara')
  );
  const destClean = dedupeParentheticalName(
    formatPlaceNameTitleCase((destinationInput || '').trim() || 'Stn. Bekasi')
  );

  try {
    // 1. Special realistic transit flow: Stn. Jatinegara / Stn. Klender <-> Stn. Tebet
    const jatinegaraTebetOptions = buildJatinegaraOrKlenderToTebetOptions(
      originClean,
      destClean,
      selectedMode
    );
    if (jatinegaraTebetOptions && jatinegaraTebetOptions.length > 0) {
      return jatinegaraTebetOptions;
    }

    const sameLineOptions = tryBuildSameLineRouteOptions(
      originClean,
      destClean,
      selectedMode
    );
    const primary = await buildCustomRouteAsync(originClean, destClean, selectedMode);
    const primaryMinutes = primary.durationMinutes || 30;
    const oLower = originClean.toLowerCase();
    const dLower = destClean.toLowerCase();

    const options: TransitRoute[] = [primary];
    for (const directOpt of sameLineOptions) {
      if (!options.some((existing) => existing.id === directOpt.id)) {
        options.push(directOpt);
      }
    }

    // 2. Alternative 1: Rail / MRT / LRT Express Combination (East Jakarta -> Blok M / Senayan / Sudirman)
    if (
      (oLower.includes('cipinang') ||
        oLower.includes('klender') ||
        oLower.includes('kampung melayu') ||
        oLower.includes('jatinegara')) &&
      (dLower.includes('blok m') || dLower.includes('senayan') || dLower.includes('sudirman'))
    ) {
      const expRoute = synchronizeRouteDuration({
        id: 'EXP-KRL·MRT',
        mode: 'Multi-Moda',
        origin: originClean,
        destination: destClean,
        status: 'Berjalan Lancar',
        eta: computeDynamicEtaWib('32 Menit', new Date()),
        currentLocation: 'Stn. Jatinegara',
        totalDuration: '32 Menit',
        durationMinutes: 32,
        modeCombination: 'JakLingko + KRL + MRT Jakarta',
        corridorName: `Kombinasi Tercepat (JakLingko → KRL Stn. Jatinegara → MRT Dukuh Atas)`,
        pathCoordinates: [
          primary.pathCoordinates[0] || [-6.21435, 106.88255],
          [-6.21515, 106.87025],
          [-6.20992, 106.85022],
          [-6.20242, 106.82342],
          primary.pathCoordinates[primary.pathCoordinates.length - 1] || [-6.24350, 106.80160],
        ],
        intermediateStops: [
          { name: 'Stn. Jatinegara', coordinates: [-6.21515, 106.87025], mode: 'KRL', order: 1 },
          { name: 'Stn. Manggarai', coordinates: [-6.20992, 106.85022], mode: 'KRL', order: 2 },
          { name: 'Stn. MRT Dukuh Atas BNI', coordinates: [-6.20182, 106.82280], mode: 'MRT', order: 3 },
          { name: 'Stn. MRT Senayan Mastercard', coordinates: [-6.22665, 106.80255], mode: 'MRT', order: 4 },
        ],
        steps: [
          {
            id: `opt-exp-1-${Date.now()}`,
            stepNumber: 1,
            mode: 'JakLingko',
            instruction: `Naik Mikrotrans JakLingko / TJ Koridor 11 dari ${originClean} menuju Stn. Jatinegara.`,
            detail: 'Menghubungkan titik asal langsung ke jalur rel bebas macet',
            durationOrDistance: '6 mnt',
            coordinates: primary.pathCoordinates[0] || [-6.21435, 106.88255],
            stationName: originClean,
          },
          {
            id: `opt-exp-2-${Date.now()}`,
            stepNumber: 2,
            mode: 'KRL',
            instruction: 'Naik KRL Commuter Line Cikarang Line dari Stn. Jatinegara menuju Stn. Sudirman / Dukuh Atas.',
            detail: 'Melewati Stn. Matraman & Stn. Manggarai tanpa macet jalan raya',
            durationOrDistance: '14 mnt',
            coordinates: [-6.20992, 106.85022],
            stationName: 'Stn. Manggarai',
          },
          {
            id: `opt-exp-3-${Date.now()}`,
            stepNumber: 3,
            mode: 'MRT',
            instruction: `Transit jalan kaki pendek ke Stn. MRT Dukuh Atas BNI, lanjut MRT Jakarta hingga ${destClean}.`,
            detail: 'Tiba lebih cepat via jalur bawah tanah MRT Jakarta',
            durationOrDistance: '12 mnt',
            coordinates: primary.pathCoordinates[primary.pathCoordinates.length - 1] || [-6.24350, 106.80160],
            stationName: destClean,
          },
        ],
      });
      options.push(expRoute);

      const lrtRoute = synchronizeRouteDuration({
        id: 'ALT-LRT·TJ',
        mode: 'Multi-Moda',
        origin: originClean,
        destination: destClean,
        status: 'Berjalan Lancar',
        eta: computeDynamicEtaWib('36 Menit', new Date()),
        currentLocation: 'Stn. LRT Cawang',
        totalDuration: '36 Menit',
        durationMinutes: 36,
        modeCombination: 'TransJakarta + LRT Jabodebek + MRT',
        corridorName: `Alternatif Layang LRT Jabodebek (via Halte Cawang BNN → Dukuh Atas)`,
        pathCoordinates: [
          primary.pathCoordinates[0] || [-6.21435, 106.88255],
          [-6.24570, 106.87120],
          [-6.22860, 106.83300],
          [-6.20440, 106.82450],
          primary.pathCoordinates[primary.pathCoordinates.length - 1] || [-6.24350, 106.80160],
        ],
        intermediateStops: [
          { name: 'Stn. LRT Cawang', coordinates: [-6.24570, 106.87120], mode: 'LRT', order: 1 },
          { name: 'Stn. LRT Kuningan', coordinates: [-6.22860, 106.83300], mode: 'LRT', order: 2 },
          { name: 'Stn. LRT Dukuh Atas', coordinates: [-6.20440, 106.82450], mode: 'LRT', order: 3 },
        ],
        steps: [
          {
            id: `opt-lrt-1-${Date.now()}`,
            stepNumber: 1,
            mode: 'TransJakarta',
            instruction: `Naik TransJakarta / JakLingko dari ${originClean} menuju simpul Stn. LRT Cawang.`,
            detail: 'Koneksi langsung ke stasiun layang LRT Jabodebek',
            durationOrDistance: '10 mnt',
            coordinates: [-6.24570, 106.87120],
            stationName: 'Stn. LRT Cawang',
          },
          {
            id: `opt-lrt-2-${Date.now()}`,
            stepNumber: 2,
            mode: 'LRT',
            instruction: 'Naik LRT Jabodebek melewati Kuningan & Rasuna Said hingga Stn. LRT Dukuh Atas.',
            detail: 'Jalur layang bebas kemacetan',
            durationOrDistance: '14 mnt',
            coordinates: [-6.20440, 106.82450],
            stationName: 'Stn. LRT Dukuh Atas',
          },
          {
            id: `opt-lrt-3-${Date.now()}`,
            stepNumber: 3,
            mode: 'MRT',
            instruction: `Lanjut MRT Jakarta / TransJakarta Koridor 1 menuju ${destClean}.`,
            detail: 'Tiba di lokasi tujuan akhir',
            durationOrDistance: '12 mnt',
            coordinates: primary.pathCoordinates[primary.pathCoordinates.length - 1] || [-6.24350, 106.80160],
            stationName: destClean,
          },
        ],
      });
      options.push(lrtRoute);
    } else if (primary.mode !== 'TransJakarta' || primary.steps.length <= 3) {
      // Provide a connected TransJakarta + JakLingko alternative
      const altMins = primaryMinutes + 8;
      const midMins = Math.max(8, altMins - 10);
      const altRoute = synchronizeRouteDuration({
        id: `${primary.id}-ALT`,
        mode: 'Multi-Moda',
        origin: primary.origin,
        destination: primary.destination,
        status: 'Berjalan Lancar',
        eta: computeDynamicEtaWib(`${altMins} Menit`, new Date()),
        currentLocation: primary.steps[0]?.stationName || primary.origin,
        totalDuration: `${altMins} Menit`,
        durationMinutes: altMins,
        modeCombination: 'TransJakarta + JakLingko',
        corridorName: `Alternatif Koridor TransJakarta & Pengumpan JakLingko`,
        pathCoordinates: primary.pathCoordinates,
        intermediateStops: primary.intermediateStops,
        steps: [
          {
            id: `alt-tj-1-${Date.now()}`,
            stepNumber: 1,
            mode: 'JakLingko',
            instruction: `Naik Mikrotrans JakLingko pengumpan terdekat dari ${primary.origin} menuju halte TransJakarta utama.`,
            detail: 'Alternatif jalan raya dengan akses lebih dekat ke titik awal',
            durationOrDistance: '8 mnt',
            coordinates: primary.steps[0]?.coordinates || primary.pathCoordinates[0] || [-6.21515, 106.87025],
            stationName: primary.origin,
          },
          {
            id: `alt-tj-2-${Date.now()}`,
            stepNumber: 2,
            mode: 'TransJakarta',
            instruction: `Lanjutkan menggunakan koridor utama TransJakarta menuju kawasan ${primary.destination}.`,
            detail: 'Melalui jalur khusus Busway',
            durationOrDistance: `${midMins} mnt`,
            coordinates: primary.steps[Math.min(1, primary.steps.length - 1)]?.coordinates || primary.pathCoordinates[0] || [-6.21515, 106.87025],
            stationName: primary.steps[Math.min(1, primary.steps.length - 1)]?.stationName || 'Halte Transit Utama',
          },
          {
            id: `alt-tj-3-${Date.now()}`,
            stepNumber: 3,
            mode: 'Jalan Kaki',
            instruction: `Turun di halte terdekat dan jalan kaki 100 meter tiba di ${primary.destination}.`,
            detail: 'Sambungan akhir menuju lokasi tujuan',
            durationOrDistance: '100m · 2 mnt',
            coordinates: primary.steps[primary.steps.length - 1]?.coordinates || primary.pathCoordinates[primary.pathCoordinates.length - 1] || [-6.23615, 106.99945],
            stationName: primary.destination,
          },
        ],
      });
      options.push(altRoute);
    }

    // Sort shortest first and tag #1 as Rute Tercepat
    const sorted = [...options]
      .map((opt) => synchronizeRouteDuration(opt))
      .sort((a, b) => (a.durationMinutes ?? 30) - (b.durationMinutes ?? 30));

    return sorted.map((opt, idx) => ({
      ...opt,
      isFastest: idx === 0,
    }));
  } catch {
    const safeFallback = synchronizeRouteDuration(
      buildCustomRoute(originClean, destClean, selectedMode)
    );
    return [{ ...safeFallback, isFastest: true }];
  }
}

/**
 * Finds real Jabodetabek halts/stations along a snapped road path in order of travel
 */
function extractStopsAlongPath(
  pathCoords: [number, number][],
  steps: TransitStep[]
): RouteStop[] {
  if (!pathCoords || pathCoords.length < 2) return [];

  const matched: { stop: RouteStop; pathIdx: number }[] = [];

  for (const st of JAKARTA_STATIONS) {
    const tooCloseToStep = steps.some(
      (s) =>
        Math.hypot(
          s.coordinates[0] - st.coordinates[0],
          s.coordinates[1] - st.coordinates[1]
        ) < 0.0012
    );
    if (tooCloseToStep) continue;

    let bestDist = Infinity;
    let bestIdx = -1;
    for (let i = 0; i < pathCoords.length; i++) {
      const d = Math.hypot(
        pathCoords[i][0] - st.coordinates[0],
        pathCoords[i][1] - st.coordinates[1]
      );
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestDist < 0.0024 && bestIdx !== -1) {
      const mappedMode: RouteStop['mode'] =
        st.type === 'KRL'
          ? 'KRL'
          : st.type === 'MRT'
          ? 'MRT'
          : st.type === 'LRT'
          ? 'LRT'
          : st.type === 'JakLingko'
          ? 'JakLingko'
          : 'TransJakarta';
      matched.push({
        stop: {
          name: st.name,
          coordinates: st.coordinates,
          mode: mappedMode,
        },
        pathIdx: bestIdx,
      });
    }
  }

  matched.sort((a, b) => a.pathIdx - b.pathIdx);
  return matched.map((m, idx) => ({ ...m.stop, order: idx + 1 }));
}

/**
 * Selects the realistic, official Jakarta transit interchange based on geography & corridors
 */
function selectOptimalTransitHub(
  oLower: string,
  dLower: string,
  origInfo: { coord: [number, number]; hubName: string },
  destInfo: { coord: [number, number]; hubName: string }
): {
  hubName: string;
  coordinates: [number, number];
  routeCode: string;
  primaryMode: 'KRL' | 'MRT' | 'TransJakarta' | 'JakLingko' | 'Jalan Kaki';
  secondLegMode: 'KRL' | 'MRT' | 'TransJakarta' | 'JakLingko' | 'Jalan Kaki';
  firstLegCorridor: string;
  secondLegCorridor: string;
  transferNote: string;
} {
  const combined = `${oLower} ${dLower}`;

  // 0. Routes involving Tebet + East Jakarta (Kampung Melayu / Jatinegara / Klender / Cipinang) -> Kampung Melayu
  if (
    combined.includes('tebet') &&
    (combined.includes('kampung melayu') ||
      combined.includes('jatinegara') ||
      combined.includes('klender') ||
      combined.includes('cipinang') ||
      combined.includes('duren sawit') ||
      combined.includes('pondok bambu'))
  ) {
    return {
      hubName: 'Halte Kampung Melayu',
      coordinates: [-6.22425, 106.86685],
      routeCode: 'JAK-106·105',
      primaryMode: 'JakLingko',
      secondLegMode: 'JakLingko',
      firstLegCorridor: 'Mikrotrans JakLingko JAK-106',
      secondLegCorridor: 'Mikrotrans JakLingko JAK-105',
      transferNote: 'Transit resmi di area Terminal Kampung Melayu (jalan penghubung singkat antar-armada)',
    };
  }

  // 1. Routes involving Kampung Rambutan / Pasar Rebo / Ciracas / Cililitan / Kramat Jati
  if (
    combined.includes('kampung rambutan') ||
    combined.includes('pasar rebo') ||
    combined.includes('ciracas') ||
    combined.includes('cililitan') ||
    combined.includes('pgc') ||
    combined.includes('kramat jati')
  ) {
    if (
      combined.includes('kuningan') ||
      combined.includes('gatot subroto') ||
      combined.includes('semanggi') ||
      combined.includes('slipi') ||
      combined.includes('cawang') ||
      combined.includes('bnn')
    ) {
      return {
        hubName: 'Halte Cawang Sentral (BNN)',
        coordinates: [-6.24325, 106.86715],
        routeCode: 'TJ-7D',
        primaryMode: 'TransJakarta',
        secondLegMode: 'TransJakarta',
        firstLegCorridor: 'TransJakarta Koridor 7',
        secondLegCorridor: 'TransJakarta Koridor 9 / Lintas Cawang BNN',
        transferNote: 'Transit resmi antar-koridor di Halte Integrasi Cawang Sentral (BNN)',
      };
    }
    return {
      hubName: 'Halte Kampung Rambutan',
      coordinates: [-6.30935, 106.88245],
      routeCode: 'TJ-07',
      primaryMode: 'TransJakarta',
      secondLegMode: 'TransJakarta',
      firstLegCorridor: 'TransJakarta Koridor 7 / Mikrotrans Pengumpan',
      secondLegCorridor: 'TransJakarta Koridor 7 (Kp. Rambutan – Kp. Melayu)',
      transferNote: 'Transit resmi di Terminal / Halte Kampung Rambutan',
    };
  }

  // 2. Routes involving Cawang / BNN / Halim / Kalibata / Kuningan / Rasuna Said / Tebet
  if (
    combined.includes('bnn') ||
    combined.includes('cawang') ||
    combined.includes('kuningan') ||
    combined.includes('rasuna said') ||
    combined.includes('halim') ||
    combined.includes('tebet')
  ) {
    return {
      hubName: 'Halte Cawang Sentral (BNN)',
      coordinates: [-6.24325, 106.86715],
      routeCode: 'TJ-09',
      primaryMode: 'TransJakarta',
      secondLegMode: 'TransJakarta',
      firstLegCorridor: 'TransJakarta Koridor 7 / 9 / JakLingko',
      secondLegCorridor: 'TransJakarta Koridor Lintas Cawang BNN',
      transferNote: 'Simpul transit timur-selatan di Halte Cawang Sentral (BNN)',
    };
  }

  // 3. Routes involving Ancol / Kemayoran / Senen / Rawamangun / Kelapa Gading / Pulogadung
  if (
    combined.includes('ancol') ||
    combined.includes('gunung sahari') ||
    combined.includes('kelapa gading') ||
    combined.includes('pulogadung') ||
    combined.includes('pulo gadung') ||
    combined.includes('rawamangun') ||
    combined.includes('cempaka putih') ||
    combined.includes('sunter') ||
    combined.includes('kemayoran') ||
    combined.includes('senen')
  ) {
    return {
      hubName: 'Halte Senen Sentral',
      coordinates: [-6.17720, 106.84145],
      routeCode: 'TJ-05',
      primaryMode: 'TransJakarta',
      secondLegMode: 'TransJakarta',
      firstLegCorridor: 'TransJakarta Koridor 5 / 2 / 4',
      secondLegCorridor: 'TransJakarta Koridor 5 / 5C via Senen Sentral',
      transferNote: 'Transit resmi di Halte Integrasi Senen Sentral',
    };
  }

  // 4. Routes involving West/North Jakarta (Harmoni / Grogol / Kalideres / Kota Tua / Glodok / Juanda)
  if (
    combined.includes('harmoni') ||
    combined.includes('grogol') ||
    combined.includes('kalideres') ||
    combined.includes('kota tua') ||
    combined.includes('glodok') ||
    combined.includes('juanda')
  ) {
    return {
      hubName: 'Halte Harmoni',
      coordinates: [-6.16562, 106.82042],
      routeCode: 'TJ-01',
      primaryMode: 'TransJakarta',
      secondLegMode: 'TransJakarta',
      firstLegCorridor: 'TransJakarta Koridor 1 / 3 / 8',
      secondLegCorridor: 'TransJakarta Koridor Lintas Harmoni',
      transferNote: 'Transit resmi di Halte Harmoni',
    };
  }

  // 5. Routes involving East Jakarta (Cipinang / Klender / Pulo Gebang / Jatinegara / Pondok Bambu / Duren Sawit)
  if (
    combined.includes('cipinang') ||
    combined.includes('klender') ||
    combined.includes('pulo gebang') ||
    combined.includes('pondok bambu') ||
    combined.includes('duren sawit') ||
    combined.includes('kampung melayu') ||
    combined.includes('jatinegara')
  ) {
    return {
      hubName: 'Halte Kampung Melayu',
      coordinates: [-6.22425, 106.86685],
      routeCode: 'TJ-11',
      primaryMode: 'TransJakarta',
      secondLegMode: 'TransJakarta',
      firstLegCorridor: 'TransJakarta Koridor 11 / JakLingko JAK-106',
      secondLegCorridor: 'TransJakarta Koridor 5 / 5C / 7',
      transferNote: 'Transit resmi di Halte Integrasi Kampung Melayu',
    };
  }

  // 6. South Jakarta (Blok M / Lebak Bulus / Pondok Indah / Senayan)
  if (
    combined.includes('blok m') ||
    combined.includes('lebak bulus') ||
    combined.includes('pondok indah') ||
    combined.includes('fatmawati')
  ) {
    return {
      hubName: 'Blok M',
      coordinates: [-6.24350, 106.80160],
      routeCode: 'MRT·JAK102',
      primaryMode: 'MRT',
      secondLegMode: 'JakLingko',
      firstLegCorridor: 'MRT Jakarta / TransJakarta Koridor 1',
      secondLegCorridor: 'Mikrotrans JakLingko JAK-102 / Koridor 1',
      transferNote: 'Transit terpadu di Terminal & Stn. MRT Blok M',
    };
  }

  // 7. Geographic nearest official interchange fallback
  const midLat = (origInfo.coord[0] + destInfo.coord[0]) / 2;
  const midLng = (origInfo.coord[1] + destInfo.coord[1]) / 2;
  const candidateHubs: Array<{ name: string; coord: [number, number]; code: string; c1: string; c2: string }> = [
    { name: 'Halte Kampung Melayu', coord: [-6.22425, 106.86685], code: 'TJ-11', c1: 'Koridor 11 / 7 / JakLingko', c2: 'Koridor 5 / 5C / JAK-105' },
    { name: 'Stn. Manggarai', coord: [-6.20992, 106.85022], code: 'KRL-MGR', c1: 'KRL Commuter Line', c2: 'KRL / TransJakarta Koridor 4' },
    { name: 'Halte Dukuh Atas / Stn. Sudirman', coord: [-6.20242, 106.82342], code: 'TA-103', c1: 'TransJakarta / KRL', c2: 'MRT Jakarta / Koridor 1' },
    { name: 'Halte Senen Sentral', coord: [-6.17720, 106.84145], code: 'TJ-05', c1: 'TransJakarta Koridor 2 / 5', c2: 'TransJakarta Koridor 5C' },
    { name: 'Halte Cawang Sentral (BNN)', coord: [-6.24325, 106.86715], code: 'TJ-07', c1: 'TransJakarta Koridor 7 / 9', c2: 'LRT Jabodebek / Koridor 9' },
  ];

  let nearest = candidateHubs[0];
  let minD = Infinity;
  for (const h of candidateHubs) {
    const d = Math.hypot(h.coord[0] - midLat, h.coord[1] - midLng);
    if (d < minD) {
      minD = d;
      nearest = h;
    }
  }

  return {
    hubName: nearest.name,
    coordinates: nearest.coord,
    routeCode: nearest.code,
    primaryMode: 'TransJakarta',
    secondLegMode: 'TransJakarta',
    firstLegCorridor: nearest.c1,
    secondLegCorridor: nearest.c2,
    transferNote: `Transit resmi di simpul ${nearest.name}`,
  };
}
