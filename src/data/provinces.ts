import { ProvinceData, ProvinceGroup } from '../types/game';

export const PROVINCE_GROUP_META: Record<
  ProvinceGroup,
  {
    labelId: string;
    labelEn: string;
    modifiers: {
      kesehatan?: number;
      kecerdasan?: number;
      karisma?: number;
      integritas?: number;
      popularitas?: number;
      jaringan?: number;
      modalEkonomi?: number;
    };
  }
> = {
  kota_besar: {
    labelId: 'Kota Besar',
    labelEn: 'Major Metro',
    modifiers: { kecerdasan: 5, jaringan: 5 },
  },
  padat_berkembang: {
    labelId: 'Padat & Berkembang',
    labelEn: 'Dense & Developing',
    modifiers: { popularitas: 5 },
  },
  sumber_daya: {
    labelId: 'Daerah Sumber Daya',
    labelEn: 'Resource Region',
    modifiers: { kesehatan: 3, kecerdasan: -3, integritas: 3 },
  },
  nusa_bali: {
    labelId: 'Nusa Tenggara & Bali',
    labelEn: 'Bali & Nusa Tenggara',
    modifiers: { karisma: 3, modalEkonomi: 1 },
  },
  papua_maluku: {
    labelId: 'Papua & Maluku',
    labelEn: 'Papua & Maluku',
    modifiers: { karisma: 5, kecerdasan: -5, kesehatan: -3 },
  },
};

const makeProvince = (
  id: number,
  name: string,
  region: string,
  group: ProvinceGroup,
  language: string,
  cities: string[],
  regencies: string[],
): ProvinceData => ({
  id,
  name,
  region,
  group,
  language,
  cities,
  regencies,
  modifiers: { ...PROVINCE_GROUP_META[group].modifiers },
});

export const PROVINCES: ProvinceData[] = [
  // Sumatra
  makeProvince(
    1,
    'Aceh',
    'Sumatra',
    'padat_berkembang',
    'Aceh',
    ['Kota Banda Aceh', 'Kota Sabang', 'Kota Lhokseumawe', 'Kota Langsa', 'Kota Subulussalam'],
    [
      'Kab. Aceh Barat', 'Kab. Aceh Barat Daya', 'Kab. Aceh Besar', 'Kab. Aceh Jaya', 'Kab. Aceh Selatan',
      'Kab. Aceh Singkil', 'Kab. Aceh Tamiang', 'Kab. Aceh Tengah', 'Kab. Aceh Timur', 'Kab. Aceh Utara',
      'Kab. Bener Meriah', 'Kab. Bireuen', 'Kab. Gayo Lues', 'Kab. Nagan Raya', 'Kab. Pidie',
      'Kab. Pidie Jaya', 'Kab. Simeulue', 'Kab. Aceh Tenggara',
    ],
  ),
  makeProvince(
    2,
    'Sumatera Utara',
    'Sumatra',
    'kota_besar',
    'Batak / Melayu',
    [
      'Kota Medan', 'Kota Binjai', 'Kota Pematangsiantar', 'Kota Tebing Tinggi',
      'Kota Tanjungbalai', 'Kota Sibolga', 'Kota Padangsidimpuan', 'Kota Gunungsitoli',
    ],
    [
      'Kab. Asahan', 'Kab. Batubara', 'Kab. Dairi', 'Kab. Deli Serdang', 'Kab. Humbang Hasundutan',
      'Kab. Karo', 'Kab. Labuhanbatu', 'Kab. Labuhanbatu Selatan', 'Kab. Labuhanbatu Utara',
      'Kab. Langkat', 'Kab. Mandailing Natal', 'Kab. Nias', 'Kab. Nias Barat', 'Kab. Nias Selatan',
      'Kab. Nias Utara', 'Kab. Padang Lawas', 'Kab. Padang Lawas Utara', 'Kab. Pakpak Bharat',
      'Kab. Samosir', 'Kab. Serdang Bedagai', 'Kab. Simalungun', 'Kab. Tapanuli Selatan',
      'Kab. Tapanuli Tengah', 'Kab. Tapanuli Utara', 'Kab. Toba',
    ],
  ),
  makeProvince(
    3,
    'Sumatera Barat',
    'Sumatra',
    'sumber_daya',
    'Minangkabau',
    [
      'Kota Padang', 'Kota Bukittinggi', 'Kota Padang Panjang', 'Kota Payakumbuh',
      'Kota Pariaman', 'Kota Sawahlunto', 'Kota Solok',
    ],
    [
      'Kab. Agam', 'Kab. Dharmasraya', 'Kab. Kepulauan Mentawai', 'Kab. Lima Puluh Kota',
      'Kab. Padang Pariaman', 'Kab. Pasaman', 'Kab. Pasaman Barat', 'Kab. Pesisir Selatan',
      'Kab. Sijunjung', 'Kab. Solok', 'Kab. Solok Selatan', 'Kab. Tanah Datar',
    ],
  ),
  makeProvince(
    4,
    'Riau',
    'Sumatra',
    'sumber_daya',
    'Melayu Riau',
    ['Kota Pekanbaru', 'Kota Dumai'],
    [
      'Kab. Bengkalis', 'Kab. Indragiri Hilir', 'Kab. Indragiri Hulu', 'Kab. Kampar',
      'Kab. Kepulauan Meranti', 'Kab. Kuantan Singingi', 'Kab. Pelalawan', 'Kab. Rokan Hilir',
      'Kab. Rokan Hulu', 'Kab. Siak',
    ],
  ),
  makeProvince(
    5,
    'Kepulauan Riau',
    'Sumatra',
    'padat_berkembang',
    'Melayu Kepri',
    ['Kota Batam', 'Kota Tanjung Pinang'],
    ['Kab. Bintan', 'Kab. Karimun', 'Kab. Kepulauan Anambas', 'Kab. Lingga', 'Kab. Natuna'],
  ),
  makeProvince(
    6,
    'Jambi',
    'Sumatra',
    'padat_berkembang',
    'Melayu Jambi',
    ['Kota Jambi', 'Kota Sungai Penuh'],
    [
      'Kab. Batang Hari', 'Kab. Bungo', 'Kab. Kerinci', 'Kab. Merangin', 'Kab. Muaro Jambi',
      'Kab. Sarolangun', 'Kab. Tanjung Jabung Barat', 'Kab. Tanjung Jabung Timur', 'Kab. Tebo',
    ],
  ),
  makeProvince(
    7,
    'Sumatera Selatan',
    'Sumatra',
    'padat_berkembang',
    'Melayu Palembang',
    ['Kota Palembang', 'Kota Pagar Alam', 'Kota Lubuklinggau', 'Kota Prabumulih'],
    [
      'Kab. Banyuasin', 'Kab. Empat Lawang', 'Kab. Lahat', 'Kab. Muara Enim', 'Kab. Musi Banyuasin',
      'Kab. Musi Rawas', 'Kab. Musi Rawas Utara', 'Kab. Ogan Ilir', 'Kab. Ogan Komering Hilir',
      'Kab. Ogan Komering Ulu', 'Kab. Ogan Komering Ulu Selatan', 'Kab. Ogan Komering Ulu Timur',
      'Kab. Penukal Abab Lematang Ilir',
    ],
  ),
  makeProvince(
    8,
    'Bengkulu',
    'Sumatra',
    'padat_berkembang',
    'Rejang / Melayu Bengkulu',
    ['Kota Bengkulu'],
    [
      'Kab. Bengkulu Selatan', 'Kab. Bengkulu Tengah', 'Kab. Bengkulu Utara', 'Kab. Kaur',
      'Kab. Kepahiang', 'Kab. Lebong', 'Kab. Mukomuko', 'Kab. Rejang Lebong', 'Kab. Seluma',
    ],
  ),
  makeProvince(
    9,
    'Lampung',
    'Sumatra',
    'padat_berkembang',
    'Lampung',
    ['Kota Bandar Lampung', 'Kota Metro'],
    [
      'Kab. Lampung Barat', 'Kab. Lampung Selatan', 'Kab. Lampung Tengah', 'Kab. Lampung Timur',
      'Kab. Lampung Utara', 'Kab. Mesuji', 'Kab. Pesawaran', 'Kab. Pesisir Barat', 'Kab. Pringsewu',
      'Kab. Tanggamus', 'Kab. Tulang Bawang', 'Kab. Tulang Bawang Barat', 'Kab. Way Kanan',
    ],
  ),
  makeProvince(
    10,
    'Bangka Belitung',
    'Sumatra',
    'padat_berkembang',
    'Melayu Bangka',
    ['Kota Pangkal Pinang'],
    [
      'Kab. Bangka', 'Kab. Bangka Barat', 'Kab. Bangka Selatan', 'Kab. Bangka Tengah',
      'Kab. Belitung', 'Kab. Belitung Timur',
    ],
  ),

  // Jawa
  makeProvince(
    11,
    'Banten',
    'Jawa',
    'padat_berkembang',
    'Sunda Banten / Jawa Serang',
    ['Kota Serang', 'Kota Cilegon', 'Kota Tangerang', 'Kota Tangerang Selatan'],
    ['Kab. Lebak', 'Kab. Pandeglang', 'Kab. Serang', 'Kab. Tangerang'],
  ),
  makeProvince(
    12,
    'DKI Jakarta',
    'Jawa',
    'kota_besar',
    'Betawi',
    [
      'Kota Jakarta Barat', 'Kota Jakarta Pusat', 'Kota Jakarta Selatan',
      'Kota Jakarta Timur', 'Kota Jakarta Utara',
    ],
    ['Kab. Kepulauan Seribu'],
  ),
  makeProvince(
    13,
    'Jawa Barat',
    'Jawa',
    'padat_berkembang',
    'Sunda',
    [
      'Kota Bandung', 'Kota Banjar', 'Kota Bekasi', 'Kota Bogor', 'Kota Cimahi',
      'Kota Cirebon', 'Kota Depok', 'Kota Sukabumi', 'Kota Tasikmalaya',
    ],
    [
      'Kab. Bandung', 'Kab. Bandung Barat', 'Kab. Bekasi', 'Kab. Bogor', 'Kab. Ciamis',
      'Kab. Cianjur', 'Kab. Cirebon', 'Kab. Garut', 'Kab. Indramayu', 'Kab. Karawang',
      'Kab. Kuningan', 'Kab. Majalengka', 'Kab. Pangandaran', 'Kab. Purwakarta',
      'Kab. Subang', 'Kab. Sukabumi', 'Kab. Sumedang', 'Kab. Tasikmalaya',
    ],
  ),
  makeProvince(
    14,
    'Jawa Tengah',
    'Jawa',
    'padat_berkembang',
    'Jawa',
    ['Kota Semarang', 'Kota Magelang', 'Kota Pekalongan', 'Kota Salatiga', 'Kota Surakarta (Solo)', 'Kota Tegal'],
    [
      'Kab. Banjarnegara', 'Kab. Banyumas', 'Kab. Batang', 'Kab. Blora', 'Kab. Boyolali',
      'Kab. Brebes', 'Kab. Cilacap', 'Kab. Demak', 'Kab. Grobogan', 'Kab. Jepara',
      'Kab. Karanganyar', 'Kab. Kebumen', 'Kab. Kendal', 'Kab. Klaten', 'Kab. Kudus',
      'Kab. Magelang', 'Kab. Pati', 'Kab. Pekalongan', 'Kab. Pemalang', 'Kab. Purbalingga',
      'Kab. Purworejo', 'Kab. Rembang', 'Kab. Semarang', 'Kab. Sragen', 'Kab. Sukoharjo',
      'Kab. Tegal', 'Kab. Temanggung', 'Kab. Wonogiri', 'Kab. Wonosobo',
    ],
  ),
  makeProvince(
    15,
    'DI Yogyakarta',
    'Jawa',
    'padat_berkembang',
    'Jawa Krama',
    ['Kota Yogyakarta'],
    ['Kab. Bantul', 'Kab. Gunungkidul', 'Kab. Kulon Progo', 'Kab. Sleman'],
  ),
  makeProvince(
    16,
    'Jawa Timur',
    'Jawa',
    'kota_besar',
    'Jawa Timur / Madura',
    [
      'Kota Surabaya', 'Kota Batu', 'Kota Blitar', 'Kota Kediri', 'Kota Madiun',
      'Kota Malang', 'Kota Mojokerto', 'Kota Pasuruan', 'Kota Probolinggo',
    ],
    [
      'Kab. Bangkalan', 'Kab. Banyuwangi', 'Kab. Blitar', 'Kab. Bojonegoro', 'Kab. Bondowoso',
      'Kab. Gresik', 'Kab. Jember', 'Kab. Jombang', 'Kab. Kediri', 'Kab. Lamongan',
      'Kab. Lumajang', 'Kab. Madiun', 'Kab. Magetan', 'Kab. Malang', 'Kab. Mojokerto',
      'Kab. Nganjuk', 'Kab. Ngawi', 'Kab. Pacitan', 'Kab. Pamekasan', 'Kab. Pasuruan',
      'Kab. Ponorogo', 'Kab. Probolinggo', 'Kab. Sampang', 'Kab. Sidoarjo', 'Kab. Situbondo',
      'Kab. Sumenep', 'Kab. Trenggalek', 'Kab. Tuban', 'Kab. Tulungagung',
    ],
  ),

  // Bali dan Nusa Tenggara
  makeProvince(
    17,
    'Bali',
    'Bali & Nusa Tenggara',
    'nusa_bali',
    'Bali',
    ['Kota Denpasar'],
    [
      'Kab. Badung', 'Kab. Bangli', 'Kab. Buleleng', 'Kab. Gianyar',
      'Kab. Jembrana', 'Kab. Karangasem', 'Kab. Klungkung', 'Kab. Tabanan',
    ],
  ),
  makeProvince(
    18,
    'Nusa Tenggara Barat',
    'Bali & Nusa Tenggara',
    'nusa_bali',
    'Sasak / Sumbawa',
    ['Kota Mataram', 'Kota Bima'],
    [
      'Kab. Dompu', 'Kab. Lombok Barat', 'Kab. Lombok Tengah', 'Kab. Lombok Timur',
      'Kab. Lombok Utara', 'Kab. Sumbawa', 'Kab. Sumbawa Barat',
    ],
  ),
  makeProvince(
    19,
    'Nusa Tenggara Timur',
    'Bali & Nusa Tenggara',
    'nusa_bali',
    'Melayu Kupang / Flores',
    ['Kota Kupang'],
    [
      'Kab. Alor', 'Kab. Belu', 'Kab. Ende', 'Kab. Flores Timur', 'Kab. Kupang',
      'Kab. Lembata', 'Kab. Malaka', 'Kab. Manggarai', 'Kab. Manggarai Barat', 'Kab. Manggarai Timur',
      'Kab. Ngada', 'Kab. Nagekeo', 'Kab. Rote Ndao', 'Kab. Sabu Raijua', 'Kab. Sikka',
      'Kab. Sumba Barat', 'Kab. Sumba Barat Daya', 'Kab. Sumba Tengah', 'Kab. Sumba Timur',
      'Kab. Timor Tengah Selatan', 'Kab. Timor Tengah Utara',
    ],
  ),

  // Kalimantan
  makeProvince(
    20,
    'Kalimantan Barat',
    'Kalimantan',
    'sumber_daya',
    'Melayu Pontianak / Dayak',
    ['Kota Pontianak', 'Kota Singkawang'],
    [
      'Kab. Bengkayang', 'Kab. Kapuas Hulu', 'Kab. Kayong Utara', 'Kab. Ketapang',
      'Kab. Kubu Raya', 'Kab. Landak', 'Kab. Melawi', 'Kab. Mempawah',
      'Kab. Sambas', 'Kab. Sanggau', 'Kab. Sekadau', 'Kab. Sintang',
    ],
  ),
  makeProvince(
    21,
    'Kalimantan Tengah',
    'Kalimantan',
    'sumber_daya',
    'Dayak Ngaju',
    ['Kota Palangkaraya'],
    [
      'Kab. Barito Selatan', 'Kab. Barito Timur', 'Kab. Barito Utara', 'Kab. Gunung Mas',
      'Kab. Katingan', 'Kab. Kapuas', 'Kab. Kotawaringin Barat', 'Kab. Kotawaringin Timur',
      'Kab. Lamandau', 'Kab. Murung Raya', 'Kab. Pulang Pisau', 'Kab. Seruyan', 'Kab. Sukamara',
    ],
  ),
  makeProvince(
    22,
    'Kalimantan Selatan',
    'Kalimantan',
    'sumber_daya',
    'Banjar',
    ['Kota Banjarmasin', 'Kota Banjarbaru'],
    [
      'Kab. Balangan', 'Kab. Banjar', 'Kab. Barito Kuala', 'Kab. Hulu Sungai Selatan',
      'Kab. Hulu Sungai Tengah', 'Kab. Hulu Sungai Utara', 'Kab. Kotabaru', 'Kab. Tabalong',
      'Kab. Tanah Bumbu', 'Kab. Tanah Laut', 'Kab. Tapin',
    ],
  ),
  makeProvince(
    23,
    'Kalimantan Timur',
    'Kalimantan',
    'sumber_daya',
    'Kutai / Banjar',
    ['Kota Balikpapan', 'Kota Bontang', 'Kota Samarinda'],
    [
      'Kab. Berau', 'Kab. Kutai Barat', 'Kab. Kutai Kartanegara', 'Kab. Kutai Timur',
      'Kab. Mahakam Ulu', 'Kab. Paser', 'Kab. Penajam Paser Utara',
    ],
  ),
  makeProvince(
    24,
    'Kalimantan Utara',
    'Kalimantan',
    'sumber_daya',
    'Tidung / Bulungan',
    ['Kota Tarakan'],
    ['Kab. Bulungan', 'Kab. Malinau', 'Kab. Nunukan', 'Kab. Tana Tidung'],
  ),

  // Sulawesi
  makeProvince(
    25,
    'Sulawesi Utara',
    'Sulawesi',
    'sumber_daya',
    'Melayu Manado / Minahasa',
    ['Kota Manado', 'Kota Bitung', 'Kota Kotamobagu', 'Kota Tomohon'],
    [
      'Kab. Bolaang Mongondow', 'Kab. Bolaang Mongondow Selatan', 'Kab. Bolaang Mongondow Timur',
      'Kab. Bolaang Mongondow Utara', 'Kab. Kepulauan Sangihe', 'Kab. Kepulauan Siau Tagulandang Biaro',
      'Kab. Kepulauan Talaud', 'Kab. Minahasa', 'Kab. Minahasa Selatan', 'Kab. Minahasa Tenggara',
      'Kab. Minahasa Utara',
    ],
  ),
  makeProvince(
    26,
    'Gorontalo',
    'Sulawesi',
    'sumber_daya',
    'Gorontalo',
    ['Kota Gorontalo'],
    ['Kab. Boalemo', 'Kab. Bone Bolango', 'Kab. Gorontalo', 'Kab. Gorontalo Utara', 'Kab. Pohuwato'],
  ),
  makeProvince(
    27,
    'Sulawesi Tengah',
    'Sulawesi',
    'sumber_daya',
    'Kaili',
    ['Kota Palu'],
    [
      'Kab. Banggai', 'Kab. Banggai Kepulauan', 'Kab. Banggai Laut', 'Kab. Buol',
      'Kab. Donggala', 'Kab. Morowali', 'Kab. Morowali Utara', 'Kab. Parigi Moutong',
      'Kab. Poso', 'Kab. Sigi', 'Kab. Tojo Una-Una', 'Kab. Toli-Toli',
    ],
  ),
  makeProvince(
    28,
    'Sulawesi Barat',
    'Sulawesi',
    'sumber_daya',
    'Mandar',
    [],
    [
      'Kab. Majene', 'Kab. Mamasa', 'Kab. Mamuju', 'Kab. Mamuju Tengah',
      'Kab. Mamuju Utara', 'Kab. Pasangkayu', 'Kab. Polewali Mandar',
    ],
  ),
  makeProvince(
    29,
    'Sulawesi Selatan',
    'Sulawesi',
    'kota_besar',
    'Makassar / Bugis',
    ['Kota Makassar', 'Kota Palopo', 'Kota Parepare'],
    [
      'Kab. Bantaeng', 'Kab. Barru', 'Kab. Bone', 'Kab. Bulukumba', 'Kab. Enrekang',
      'Kab. Gowa', 'Kab. Jeneponto', 'Kab. Kepulauan Selayar', 'Kab. Luwu', 'Kab. Luwu Timur',
      'Kab. Luwu Utara', 'Kab. Maros', 'Kab. Pangkajene dan Kepulauan', 'Kab. Pinrang',
      'Kab. Sidenreng Rappang', 'Kab. Sinjai', 'Kab. Soppeng', 'Kab. Takalar',
      'Kab. Tana Toraja', 'Kab. Toraja Utara', 'Kab. Wajo',
    ],
  ),
  makeProvince(
    30,
    'Sulawesi Tenggara',
    'Sulawesi',
    'sumber_daya',
    'Tolaki / Buton',
    ['Kota Kendari', 'Kota Baubau'],
    [
      'Kab. Bombana', 'Kab. Buton', 'Kab. Buton Selatan', 'Kab. Buton Tengah', 'Kab. Buton Utara',
      'Kab. Kolaka', 'Kab. Kolaka Timur', 'Kab. Kolaka Utara', 'Kab. Konawe',
      'Kab. Konawe Kepulauan', 'Kab. Konawe Selatan', 'Kab. Konawe Utara',
      'Kab. Muna', 'Kab. Muna Barat', 'Kab. Wakatobi',
    ],
  ),

  // Maluku
  makeProvince(
    31,
    'Maluku',
    'Maluku',
    'papua_maluku',
    'Melayu Ambon',
    ['Kota Ambon', 'Kota Tual'],
    [
      'Kab. Buru', 'Kab. Buru Selatan', 'Kab. Kepulauan Aru', 'Kab. Maluku Barat Daya',
      'Kab. Maluku Tengah', 'Kab. Maluku Tenggara', 'Kab. Maluku Tenggara Barat',
      'Kab. Seram Bagian Barat', 'Kab. Seram Bagian Timur',
    ],
  ),
  makeProvince(
    32,
    'Maluku Utara',
    'Maluku',
    'papua_maluku',
    'Ternate / Melayu Malut',
    ['Kota Ternate', 'Kota Tidore Kepulauan'],
    [
      'Kab. Halmahera Barat', 'Kab. Halmahera Selatan', 'Kab. Halmahera Tengah',
      'Kab. Halmahera Timur', 'Kab. Halmahera Utara', 'Kab. Kepulauan Sula',
      'Kab. Pulau Morotai', 'Kab. Pulau Taliabu',
    ],
  ),

  // Papua
  makeProvince(
    33,
    'Papua',
    'Papua',
    'papua_maluku',
    'Melayu Papua / Biak',
    ['Kota Jayapura'],
    [
      'Kab. Biak Numfor', 'Kab. Jayapura', 'Kab. Keerom', 'Kab. Kepulauan Yapen',
      'Kab. Mamberamo Raya', 'Kab. Sarmi', 'Kab. Supiori', 'Kab. Waropen',
    ],
  ),
  makeProvince(
    34,
    'Papua Barat',
    'Papua',
    'papua_maluku',
    'Melayu Papua',
    [],
    [
      'Kab. Fakfak', 'Kab. Kaimana', 'Kab. Manokwari', 'Kab. Manokwari Selatan',
      'Kab. Pegunungan Arfak', 'Kab. Teluk Bintuni', 'Kab. Teluk Wondama',
    ],
  ),
  makeProvince(
    35,
    'Papua Selatan',
    'Papua',
    'papua_maluku',
    'Marind / Melayu Papua',
    [],
    ['Kab. Asmat', 'Kab. Boven Digoel', 'Kab. Mappi', 'Kab. Merauke'],
  ),
  makeProvince(
    36,
    'Papua Tengah',
    'Papua',
    'papua_maluku',
    'Mee / Moni',
    [],
    [
      'Kab. Deiyai', 'Kab. Dogiyai', 'Kab. Intan Jaya', 'Kab. Mimika',
      'Kab. Nabire', 'Kab. Paniai', 'Kab. Puncak', 'Kab. Puncak Jaya',
    ],
  ),
  makeProvince(
    37,
    'Papua Pegunungan',
    'Papua',
    'papua_maluku',
    'Dani / Lani',
    [],
    [
      'Kab. Jayawijaya', 'Kab. Lanny Jaya', 'Kab. Mamberamo Tengah', 'Kab. Nduga',
      'Kab. Pegunungan Bintang', 'Kab. Tolikara', 'Kab. Yahukimo', 'Kab. Yalimo',
    ],
  ),
  makeProvince(
    38,
    'Papua Barat Daya',
    'Papua',
    'papua_maluku',
    'Moi / Melayu Sorong',
    ['Kota Sorong'],
    ['Kab. Maybrat', 'Kab. Raja Ampat', 'Kab. Sorong', 'Kab. Sorong Selatan', 'Kab. Tambrauw'],
  ),
];

export const getProvinceById = (id: number): ProvinceData =>
  PROVINCES.find((p) => p.id === id) ?? PROVINCES[11];

export const getRegencyOptions = (province: ProvinceData): string[] => [
  ...province.cities,
  ...province.regencies,
];
