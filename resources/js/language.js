export const tokenize = (text) => text.toLocaleLowerCase('id').match(/\p{L}+/gu) || [];
export const reviews = [
    'Air Terjun Pelangi indah dan bersih',
    'Pemandangan indah tetapi jalan licin',
    'Pelayanan di Sanggar Tenun ramah dan cepat',
    'Petugas ramah melayani wisatawan',
    'Kebersihan Pasar Desa buruk dan toilet kotor',
    'Jalan ke Air Terjun Pelangi licin dan rusak',
    'Antrean tiket panjang dan pelayanan lambat',
    'Petugas tiket cepat tetapi toilet tidak bersih',
    'Kebun Anggrek bersih dan nyaman',
    'Pemandangan Teras Sawah Puspa sangat indah',
];
