// Static database of key Japanese mountains with verified coordinates.
// altNames are lowercased for matching against post titles/content.

export interface Mountain {
  id: string
  name: string        // Primary English name
  nameJP: string      // Japanese name (kanji)
  altNames: string[]  // Lowercase alternative spellings / romanizations
  prefectures: string[] // English prefecture names (as used in blog tags)
  lat: number
  lng: number
  elevation: number   // meters
  range?: string
}

export const MOUNTAINS: Mountain[] = [
  // ── Gunma / Niigata ─────────────────────────────────────────────
  {
    id: 'tanigawadake',
    name: 'Tanigawadake',
    nameJP: '谷川岳',
    altNames: ['tanigawa', 'tanigawadake', 'tanigawa dake', 'mt tanigawa', 'mount tanigawa', 'mt. tanigawa'],
    prefectures: ['Gunma', 'Niigata'],
    lat: 36.8328, lng: 138.9325, elevation: 1977,
    range: 'Echigo Mountains'
  },
  {
    id: 'shibutsusan',
    name: 'Shibutsusan',
    nameJP: '至仏山',
    altNames: ['shibutsu', 'shibutsusan', 'shibutsu-san', 'mt shibutsu'],
    prefectures: ['Gunma'],
    lat: 36.9289, lng: 139.1676, elevation: 2228,
    range: 'Ozegahara'
  },
  {
    id: 'hotakayama',
    name: 'Hotakayama',
    nameJP: '武尊山',
    altNames: ['hotaka', 'hotakayama', 'hotaka-yama', 'mt hotaka', 'mount hotaka'],
    prefectures: ['Gunma'],
    lat: 36.7828, lng: 139.1856, elevation: 2158,
    range: 'Hotaka Mountains'
  },
  {
    id: 'kusatsu-shiranesan',
    name: 'Kusatsu-Shiranesan',
    nameJP: '草津白根山',
    altNames: ['kusatsu shirane', 'kusatsu-shirane', 'shiranesan', 'kusatsu shiraneyama'],
    prefectures: ['Gunma'],
    lat: 36.6192, lng: 138.5375, elevation: 2160,
    range: 'Shirane Mountains'
  },
  {
    id: 'azumayasan',
    name: 'Azumayasan',
    nameJP: '四阿山',
    altNames: ['azumaya', 'azumayasan', 'shirozan', 'mt azumaya'],
    prefectures: ['Nagano', 'Gunma'],
    lat: 36.5503, lng: 138.3792, elevation: 2354,
    range: 'Azumaya Mountains'
  },
  {
    id: 'asamayama',
    name: 'Asamayama',
    nameJP: '浅間山',
    altNames: ['asama', 'asamayama', 'asama yama', 'mt asama', 'mount asama', 'asama-yama'],
    prefectures: ['Nagano', 'Gunma'],
    lat: 36.4064, lng: 138.5231, elevation: 2568,
    range: 'Asama Mountains'
  },
  {
    id: 'hiuchigadake',
    name: 'Hiuchigadake',
    nameJP: '燧ヶ岳',
    altNames: ['hiuchigatake', 'hiuchigadake', 'hiuchi', 'mt hiuchi', 'mount hiuchi'],
    prefectures: ['Fukushima', 'Niigata'],
    lat: 37.0453, lng: 139.2825, elevation: 2356,
    range: 'Ozegahara'
  },
  {
    id: 'naebasan',
    name: 'Naebasan',
    nameJP: '苗場山',
    altNames: ['naeba', 'naebasan', 'naeba-san', 'mt naeba'],
    prefectures: ['Niigata', 'Nagano'],
    lat: 36.9158, lng: 138.7119, elevation: 2145,
    range: 'Echigo Mountains'
  },
  {
    id: 'hiutiyama',
    name: 'Hiutiyama',
    nameJP: '火打山',
    altNames: ['hiuchiyama', 'hiuti', 'hiuchizan', 'mt hiuchi-yama'],
    prefectures: ['Niigata', 'Nagano'],
    lat: 36.9842, lng: 138.4267, elevation: 2462,
    range: 'Myoko-Togakushi'
  },
  // ── Tochigi ─────────────────────────────────────────────────────
  {
    id: 'nantaisan',
    name: 'Nantaisan',
    nameJP: '男体山',
    altNames: ['nantai', 'nantaisan', 'nantai-san', 'mt nantai', 'mount nantai', 'nantai san'],
    prefectures: ['Tochigi'],
    lat: 36.7681, lng: 139.4917, elevation: 2486,
    range: 'Nikko Mountains'
  },
  {
    id: 'okushiranesan',
    name: 'Okukiranesan',
    nameJP: '奥白根山',
    altNames: ['yukuriyama', 'oku-shirane', 'oku shirane', 'shiraneyama', 'nikko shiranesan'],
    prefectures: ['Tochigi', 'Gunma'],
    lat: 36.7961, lng: 139.3756, elevation: 2578,
    range: 'Nikko Mountains'
  },
  {
    id: 'nasudake',
    name: 'Nasudake',
    nameJP: '那須岳',
    altNames: ['nasu', 'nasudake', 'nasu dake', 'mt nasu', 'chaususake', 'chausu'],
    prefectures: ['Tochigi'],
    lat: 37.1189, lng: 139.9553, elevation: 1915,
    range: 'Nasu Volcanic Group'
  },
  {
    id: 'nyohosan',
    name: 'Nyohosan',
    nameJP: '女峰山',
    altNames: ['nyoho', 'nyohosan', 'nyoho-san', 'mt nyoho'],
    prefectures: ['Tochigi'],
    lat: 36.8019, lng: 139.5436, elevation: 2483,
    range: 'Nikko Mountains'
  },
  // ── Fukushima ────────────────────────────────────────────────────
  {
    id: 'bandaisan',
    name: 'Bandaisan',
    nameJP: '磐梯山',
    altNames: ['bandai', 'bandaisan', 'bandai-san', 'mt bandai', 'mount bandai'],
    prefectures: ['Fukushima'],
    lat: 37.5992, lng: 140.0564, elevation: 1816,
    range: 'Ou Mountains'
  },
  {
    id: 'adatarayama',
    name: 'Adatarayama',
    nameJP: '安達太良山',
    altNames: ['adatara', 'adatarayama', 'adatara-yama', 'mt adatara'],
    prefectures: ['Fukushima'],
    lat: 37.6467, lng: 140.2822, elevation: 1700,
    range: 'Ou Mountains'
  },
  // ── Northern Alps (Nagano / Toyama / Gifu) ───────────────────────
  {
    id: 'okuhothakadake',
    name: 'Okuhothakadake',
    nameJP: '奥穂高岳',
    altNames: ['okuhothaka', 'okuhodaka', 'okuhothakadake', 'yarihodaka', 'hodaka', 'mt hodaka', 'oku-hodaka'],
    prefectures: ['Nagano', 'Gifu'],
    lat: 36.2886, lng: 137.6478, elevation: 3190,
    range: 'Northern Alps'
  },
  {
    id: 'yarigadake',
    name: 'Yarigadake',
    nameJP: '槍ヶ岳',
    altNames: ['yari', 'yarigadake', 'yari-ga-dake', 'mt yari', 'mount yari', 'yari dake'],
    prefectures: ['Nagano', 'Gifu'],
    lat: 36.3419, lng: 137.6477, elevation: 3180,
    range: 'Northern Alps'
  },
  {
    id: 'tsubakurodake',
    name: 'Tsubakurodake',
    nameJP: '燕岳',
    altNames: ['tsubakuro', 'tsubakurodake', 'tsubakuro dake', 'mt tsubakuro', 'mount tsubakuro'],
    prefectures: ['Nagano'],
    lat: 36.3650, lng: 137.7119, elevation: 2763,
    range: 'Northern Alps'
  },
  {
    id: 'jonendake',
    name: 'Jonendake',
    nameJP: '常念岳',
    altNames: ['jonen', 'jonendake', 'jonen dake', 'mt jonen', 'jonenzan'],
    prefectures: ['Nagano'],
    lat: 36.2975, lng: 137.8092, elevation: 2857,
    range: 'Northern Alps'
  },
  {
    id: 'chogadake',
    name: 'Chogadake',
    nameJP: '蝶ヶ岳',
    altNames: ['cho', 'chogadake', 'chougatake', 'cho dake', 'butterfly peak'],
    prefectures: ['Nagano'],
    lat: 36.2714, lng: 137.7903, elevation: 2677,
    range: 'Northern Alps'
  },
  {
    id: 'daitenjiodake',
    name: 'Daiteishidake',
    nameJP: '大天井岳',
    altNames: ['daitenjō', 'daiteinzan', 'daitenshi', 'daiteiji', 'daitenjodake', 'otenjonodake'],
    prefectures: ['Nagano'],
    lat: 36.3344, lng: 137.7439, elevation: 2922,
    range: 'Northern Alps'
  },
  {
    id: 'jijigadake',
    name: 'Jijigadake',
    nameJP: '爺ヶ岳',
    altNames: ['jijiga', 'jijigadake', 'jiji', 'mt jiji'],
    prefectures: ['Nagano'],
    lat: 36.4914, lng: 137.7414, elevation: 2669,
    range: 'Northern Alps'
  },
  {
    id: 'kashimayarigadake',
    name: 'Kashimayarigadake',
    nameJP: '鹿島槍ヶ岳',
    altNames: ['kashimayari', 'kashima yari', 'kashimayarigadake', 'mt kashimayari'],
    prefectures: ['Nagano', 'Toyama'],
    lat: 36.5311, lng: 137.7308, elevation: 2889,
    range: 'Northern Alps'
  },
  {
    id: 'goryudake',
    name: 'Goryudake',
    nameJP: '五竜岳',
    altNames: ['goryu', 'goryudake', 'goryu dake', 'mt goryu', 'go-ryu'],
    prefectures: ['Nagano', 'Toyama'],
    lat: 36.5767, lng: 137.7231, elevation: 2814,
    range: 'Northern Alps'
  },
  {
    id: 'shiroumadake',
    name: 'Shiroumadake',
    nameJP: '白馬岳',
    altNames: ['shirouma', 'shiroumadake', 'shiruma dake', 'hakuba', 'mt shirouma', 'mount shirouma'],
    prefectures: ['Nagano', 'Toyama'],
    lat: 36.7606, lng: 137.7569, elevation: 2932,
    range: 'Northern Alps'
  },
  {
    id: 'tsurugidake',
    name: 'Tsurugidake',
    nameJP: '劔岳',
    altNames: ['tsurugi', 'tsurugidake', 'tsurugi dake', 'mt tsurugi', 'mount tsurugi', 'ken-dake'],
    prefectures: ['Toyama'],
    lat: 36.6219, lng: 137.6164, elevation: 2999,
    range: 'Northern Alps'
  },
  {
    id: 'tateyama',
    name: 'Tateyama',
    nameJP: '立山',
    altNames: ['tate', 'tateyama', 'tate-yama', 'mt tateyama', 'oyama'],
    prefectures: ['Toyama'],
    lat: 36.5775, lng: 137.6183, elevation: 3015,
    range: 'Northern Alps'
  },
  {
    id: 'amakazaridake',
    name: 'Amakazaridake',
    nameJP: '雨飾山',
    altNames: ['amakazari', 'amakazaridake', 'ame kazari', 'rain ornament mountain'],
    prefectures: ['Nagano', 'Niigata'],
    lat: 36.9044, lng: 137.9211, elevation: 1963,
    range: 'Northern Alps foothills'
  },
  {
    id: 'ontakesan',
    name: 'Ontakesan',
    nameJP: '御嶽山',
    altNames: ['ontake', 'ontakesan', 'ontake-san', 'mt ontake', 'mount ontake', 'ontake yama'],
    prefectures: ['Nagano', 'Gifu'],
    lat: 35.8933, lng: 137.4784, elevation: 3067,
    range: 'Central Alps'
  },
  {
    id: 'norikuradake',
    name: 'Norikuradake',
    nameJP: '乗鞍岳',
    altNames: ['norikura', 'norikuradake', 'norikura dake', 'mt norikura', 'mount norikura'],
    prefectures: ['Nagano', 'Gifu'],
    lat: 36.1072, lng: 137.5531, elevation: 3026,
    range: 'Northern Alps'
  },
  {
    id: 'kisokoma',
    name: 'Kisokoma',
    nameJP: '木曽駒ヶ岳',
    altNames: ['kisokoma', 'kiso koma', 'kisokoma-ga-dake', 'mt kisokoma', 'kiso-komagatake'],
    prefectures: ['Nagano'],
    lat: 35.7760, lng: 137.8017, elevation: 2956,
    range: 'Central Alps'
  },
  // ── Southern Alps (Nagano / Yamanashi / Shizuoka) ───────────────
  {
    id: 'kaikoma',
    name: 'Kaikomagatake',
    nameJP: '甲斐駒ヶ岳',
    altNames: ['kaikoma', 'kaiko', 'kaikomagatake', 'kai koma', 'mt kaikoma', 'mount kaikoma'],
    prefectures: ['Yamanashi', 'Nagano'],
    lat: 35.7678, lng: 138.2358, elevation: 2967,
    range: 'Southern Alps'
  },
  {
    id: 'senjogatake',
    name: 'Senjogatake',
    nameJP: '仙丈ヶ岳',
    altNames: ['senjoga', 'senjogatake', 'senjo', 'mt senjoga', 'senjō'],
    prefectures: ['Yamanashi', 'Nagano'],
    lat: 35.6511, lng: 138.1933, elevation: 3033,
    range: 'Southern Alps'
  },
  {
    id: 'kitadake',
    name: 'Kitadake',
    nameJP: '北岳',
    altNames: ['kita', 'kitadake', 'kita dake', 'mt kitadake', 'north peak'],
    prefectures: ['Yamanashi'],
    lat: 35.6744, lng: 138.2375, elevation: 3193,
    range: 'Southern Alps'
  },
  {
    id: 'ainodake',
    name: 'Ainodake',
    nameJP: '間ノ岳',
    altNames: ['aino', 'ainodake', 'aino dake', 'mt aino', 'manodake'],
    prefectures: ['Yamanashi', 'Shizuoka'],
    lat: 35.6058, lng: 138.2228, elevation: 3190,
    range: 'Southern Alps'
  },
  {
    id: 'yatsugatake',
    name: 'Yatsugatake',
    nameJP: '八ヶ岳',
    altNames: ['yatsugatake', 'yatsu', 'yatsu-ga-take', 'yatsugadake', 'mt yatsugatake', 'akadake'],
    prefectures: ['Yamanashi', 'Nagano'],
    lat: 35.9719, lng: 138.3680, elevation: 2899,
    range: 'Yatsugatake Mountains'
  },
  {
    id: 'daibosatsurei',
    name: 'Daibosatsurei',
    nameJP: '大菩薩嶺',
    altNames: ['daibosatsu', 'daibosatsurei', 'daibosatsu-rei', 'mt daibosatsu'],
    prefectures: ['Yamanashi'],
    lat: 35.7625, lng: 138.8003, elevation: 2057,
    range: 'Okutama'
  },
  {
    id: 'kinpusen',
    name: 'Kinpusen',
    nameJP: '金峰山',
    altNames: ['kinpu', 'kinpusen', 'kimpusan', 'mt kinpu', 'kinpuzan'],
    prefectures: ['Yamanashi', 'Nagano'],
    lat: 35.8292, lng: 138.6961, elevation: 2599,
    range: 'Okutama'
  },
  {
    id: 'mizugakiyama',
    name: 'Mizugakiyama',
    nameJP: '瑞牆山',
    altNames: ['mizugaki', 'mizugakiyama', 'mizugaki-yama', 'mt mizugaki'],
    prefectures: ['Yamanashi'],
    lat: 35.8253, lng: 138.6208, elevation: 2230,
    range: 'Okutama'
  },
  // ── Mount Fuji ─────────────────────────────────────────────────
  {
    id: 'fujisan',
    name: 'Mount Fuji',
    nameJP: '富士山',
    altNames: ['fuji', 'fujisan', 'fujiyama', 'mt fuji', 'mount fuji', 'fuji-san'],
    prefectures: ['Shizuoka', 'Yamanashi'],
    lat: 35.3606, lng: 138.7274, elevation: 3776,
    range: 'Fuji Volcanic Zone'
  },
  // ── Tokyo / Kanagawa ────────────────────────────────────────────
  {
    id: 'kumotoriyama',
    name: 'Kumotoriyama',
    nameJP: '雲取山',
    altNames: ['kumotori', 'kumotoriyama', 'cloud-catcher', 'mt kumotori'],
    prefectures: ['Tokyo', 'Saitama', 'Yamanashi'],
    lat: 35.8558, lng: 138.9403, elevation: 2017,
    range: 'Okutama'
  },
  {
    id: 'takaozan',
    name: 'Takaozan',
    nameJP: '高尾山',
    altNames: ['takao', 'takaozan', 'mt takao', 'mount takao', 'takaosan'],
    prefectures: ['Tokyo'],
    lat: 35.6253, lng: 139.2436, elevation: 599,
    range: 'Okutama'
  },
  {
    id: 'tanzawa',
    name: 'Tanzawa',
    nameJP: '丹沢山',
    altNames: ['tanzawa', 'tanzawayama', 'tanzawa-san', 'mt tanzawa'],
    prefectures: ['Kanagawa'],
    lat: 35.4867, lng: 139.1544, elevation: 1567,
    range: 'Tanzawa Mountains'
  },
  {
    id: 'kintoki',
    name: 'Kintoki',
    nameJP: '金時山',
    altNames: ['kintoki', 'kintokisan', 'kintoki-san', 'mt kintoki', 'kintoki yama'],
    prefectures: ['Kanagawa', 'Shizuoka'],
    lat: 35.3267, lng: 138.9961, elevation: 1212,
    range: 'Hakone'
  },
  // ── Hokkaido ────────────────────────────────────────────────────
  {
    id: 'asahidake',
    name: 'Asahidake',
    nameJP: '旭岳',
    altNames: ['asahi', 'asahidake', 'asahi dake', 'asahi-dake', 'taisetsuzan', 'daisetsuzan', 'mt asahi'],
    prefectures: ['Hokkaido'],
    lat: 43.6625, lng: 142.8564, elevation: 2291,
    range: 'Daisetsuzan'
  },
  {
    id: 'yoteisan',
    name: 'Yoteisan',
    nameJP: '羊蹄山',
    altNames: ['yotei', 'yoteisan', 'yotei-san', 'ezo fuji', 'hokkaido fuji'],
    prefectures: ['Hokkaido'],
    lat: 42.8292, lng: 140.8117, elevation: 1898,
    range: 'Hokkaido Volcanic Zone'
  },
  {
    id: 'rishiridake',
    name: 'Rishiridake',
    nameJP: '利尻山',
    altNames: ['rishiri', 'rishiridake', 'rishiri-dake', 'mt rishiri', 'rishiri fuji'],
    prefectures: ['Hokkaido'],
    lat: 45.1792, lng: 141.2208, elevation: 1721,
    range: 'Rishiri Island'
  },
  // ── Tohoku ─────────────────────────────────────────────────────
  {
    id: 'zaosan',
    name: 'Zaosan',
    nameJP: '蔵王山',
    altNames: ['zao', 'zaosan', 'zao-san', 'mt zao', 'mount zao'],
    prefectures: ['Yamagata', 'Miyagi'],
    lat: 38.1442, lng: 140.4433, elevation: 1841,
    range: 'Ou Mountains'
  },
  {
    id: 'gassan',
    name: 'Gassan',
    nameJP: '月山',
    altNames: ['gassen', 'gassan', 'gatsuzan', 'mt gassan', 'moon mountain'],
    prefectures: ['Yamagata'],
    lat: 38.5506, lng: 140.0244, elevation: 1984,
    range: 'Dewa Sanzan'
  },
  {
    id: 'chokai',
    name: 'Chokai',
    nameJP: '鳥海山',
    altNames: ['chokai', 'chokaizan', 'chokaisan', 'mt chokai', 'mount chokai', 'akita fuji'],
    prefectures: ['Akita', 'Yamagata'],
    lat: 39.0983, lng: 140.0564, elevation: 2236,
    range: 'Ou Mountains'
  },
  {
    id: 'iwatesan',
    name: 'Iwatesan',
    nameJP: '岩手山',
    altNames: ['iwate', 'iwatesan', 'iwate-san', 'mt iwate', 'nanshū'],
    prefectures: ['Iwate'],
    lat: 39.8511, lng: 141.0014, elevation: 2038,
    range: 'Ou Mountains'
  },
  // ── Chūbu / Hokuriku ────────────────────────────────────────────
  {
    id: 'hakusan',
    name: 'Hakusan',
    nameJP: '白山',
    altNames: ['hakusan', 'haku-san', 'mt hakusan', 'mount hakusan', 'shiroyama'],
    prefectures: ['Ishikawa', 'Gifu'],
    lat: 36.1536, lng: 136.7714, elevation: 2702,
    range: 'Hakusan Volcanic Zone'
  },
  {
    id: 'enasan',
    name: 'Enasan',
    nameJP: '恵那山',
    altNames: ['ena', 'enasan', 'ena-san', 'mt ena', 'mount ena'],
    prefectures: ['Gifu', 'Nagano'],
    lat: 35.4414, lng: 137.5947, elevation: 2191,
    range: 'Central Alps'
  },
  // ── Kansai / Chūgoku ────────────────────────────────────────────
  {
    id: 'daisen',
    name: 'Daisen',
    nameJP: '伯耆大山',
    altNames: ['daisen', 'oki daisen', 'mt daisen', 'tottori fuji'],
    prefectures: ['Tottori'],
    lat: 35.3700, lng: 133.5367, elevation: 1729,
    range: 'Chugoku Mountains'
  },
  {
    id: 'odaigaharayama',
    name: 'Odaigaharayama',
    nameJP: '大台ヶ原山',
    altNames: ['odaigahara', 'odaigaharayama', 'mt odaigahara'],
    prefectures: ['Nara', 'Mie'],
    lat: 34.1783, lng: 136.1211, elevation: 1695,
    range: 'Yoshino Mountains'
  },
  {
    id: 'hachikyo',
    name: 'Hachikyo',
    nameJP: '八経ヶ岳',
    altNames: ['omine', 'ominesen', 'hachikyo', 'omine-san', 'mt omine'],
    prefectures: ['Nara'],
    lat: 34.1731, lng: 135.9281, elevation: 1915,
    range: 'Omine Mountains'
  },
  // ── Shikoku ─────────────────────────────────────────────────────
  {
    id: 'tsurugisan',
    name: 'Tsurugisan',
    nameJP: '剣山',
    altNames: ['tsurugi', 'tsurugisan', 'ken-zan', 'mt tsurugi', 'sword mountain'],
    prefectures: ['Tokushima'],
    lat: 33.8575, lng: 134.0803, elevation: 1955,
    range: 'Shikoku Mountains'
  },
  {
    id: 'ishizuchisan',
    name: 'Ishizuchisan',
    nameJP: '石鎚山',
    altNames: ['ishizuchi', 'ishizuchisan', 'ishizuchi-san', 'mt ishizuchi', 'mount ishizuchi'],
    prefectures: ['Ehime'],
    lat: 33.7692, lng: 133.1131, elevation: 1982,
    range: 'Shikoku Mountains'
  },
  // ── Kyushu ──────────────────────────────────────────────────────
  {
    id: 'kujiusan',
    name: 'Kujiusan',
    nameJP: '久住山',
    altNames: ['kuju', 'kujusan', 'kuju-san', 'mt kuju', 'kujurenzan'],
    prefectures: ['Oita'],
    lat: 33.0825, lng: 131.2353, elevation: 1787,
    range: 'Kyushu Mountains'
  },
  {
    id: 'asosan',
    name: 'Asosan',
    nameJP: '阿蘇山',
    altNames: ['aso', 'asosan', 'aso-san', 'mt aso', 'mount aso'],
    prefectures: ['Kumamoto'],
    lat: 32.8842, lng: 131.1047, elevation: 1592,
    range: 'Aso Volcanic Zone'
  },
  {
    id: 'kirishima',
    name: 'Kirishimayama',
    nameJP: '霧島山',
    altNames: ['kirishima', 'kirishimayama', 'mt kirishima', 'karakunidake'],
    prefectures: ['Kagoshima', 'Miyazaki'],
    lat: 31.9311, lng: 130.8631, elevation: 1700,
    range: 'Kyushu Mountains'
  },
  {
    id: 'kaimondake',
    name: 'Kaimondake',
    nameJP: '開聞岳',
    altNames: ['kaimon', 'kaimondake', 'kaimon-dake', 'satsuma fuji', 'mt kaimon'],
    prefectures: ['Kagoshima'],
    lat: 31.1858, lng: 130.5281, elevation: 924,
    range: 'Kyushu Volcanic Zone'
  },

  // ── Additional Kanto / Tohoku / Echigo peaks ─────────────────────
  {
    id: 'myogisan',
    name: 'Myogisan',
    nameJP: '妙義山',
    altNames: ['myogi', 'myogisan', 'myougi', 'myougisan'],
    prefectures: ['Gunma'],
    lat: 36.2953, lng: 138.7469, elevation: 1104,
    range: 'Jōmō Sanzan'
  },
  {
    id: 'akagisan',
    name: 'Akagisan',
    nameJP: '赤城山',
    altNames: ['akagi', 'akagisan', 'akagiyama'],
    prefectures: ['Gunma'],
    lat: 36.5603, lng: 139.1931, elevation: 1828,
    range: 'Jōmō Sanzan'
  },
  {
    id: 'harunasan',
    name: 'Harunasan',
    nameJP: '榛名山',
    altNames: ['haruna', 'harunasan'],
    prefectures: ['Gunma'],
    lat: 36.4772, lng: 138.8508, elevation: 1449,
    range: 'Jōmō Sanzan'
  },
  {
    id: 'kurikomayama',
    name: 'Kurikomayama',
    nameJP: '栗駒山',
    altNames: ['kurikoma', 'kurikomayama', 'kurikomasan'],
    prefectures: ['Miyagi', 'Iwate', 'Akita'],
    lat: 38.9608, lng: 140.7883, elevation: 1626,
    range: 'Ōu Mountains'
  },
  {
    id: 'hachimantai',
    name: 'Hachimantai',
    nameJP: '八幡平',
    altNames: ['hachimantai'],
    prefectures: ['Iwate', 'Akita'],
    lat: 39.9578, lng: 140.8542, elevation: 1613,
    range: 'Ōu Mountains'
  },
  {
    id: 'akita-komagatake',
    name: 'Akita-Komagatake',
    nameJP: '秋田駒ヶ岳',
    altNames: ['akita komagatake', 'akitakomagatake', 'akita-komagatake', 'akitakoma'],
    prefectures: ['Akita', 'Iwate'],
    lat: 39.7614, lng: 140.7992, elevation: 1637,
    range: 'Ōu Mountains'
  },
  {
    id: 'hayachinesan',
    name: 'Hayachinesan',
    nameJP: '早池峰山',
    altNames: ['hayachine', 'hayachinesan'],
    prefectures: ['Iwate'],
    lat: 39.5583, lng: 141.4886, elevation: 1917,
    range: 'Kitakami Mountains'
  },
  {
    id: 'myokosan',
    name: 'Myokosan',
    nameJP: '妙高山',
    altNames: ['myoko', 'myokosan', 'myoukou', 'myoukousan'],
    prefectures: ['Niigata'],
    lat: 36.8914, lng: 138.1139, elevation: 2454,
    range: 'Myōkō Volcanoes'
  },
]

/** All prefecture names derived from our mountains (for fast lookup) */
export const VISITED_PREFECTURES_FROM_MOUNTAINS = new Set(
  MOUNTAINS.flatMap(m => m.prefectures)
)

/** Lowercase alt-name index for fast lookup */
export const MOUNTAIN_BY_ALT_NAME = new Map<string, Mountain>()
for (const m of MOUNTAINS) {
  for (const alt of m.altNames) {
    MOUNTAIN_BY_ALT_NAME.set(alt.toLowerCase(), m)
  }
  MOUNTAIN_BY_ALT_NAME.set(m.name.toLowerCase(), m)
  MOUNTAIN_BY_ALT_NAME.set(m.nameJP, m)
}
