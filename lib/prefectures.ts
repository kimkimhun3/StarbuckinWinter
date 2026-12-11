export interface Prefecture {
  en: string
  ja: string
}

export const PREFECTURES: Prefecture[] = [
  { en: 'Hokkaido', ja: '北海道' },
  { en: 'Aomori', ja: '青森県' },
  { en: 'Iwate', ja: '岩手県' },
  { en: 'Miyagi', ja: '宮城県' },
  { en: 'Akita', ja: '秋田県' },
  { en: 'Yamagata', ja: '山形県' },
  { en: 'Fukushima', ja: '福島県' },
  { en: 'Ibaraki', ja: '茨城県' },
  { en: 'Tochigi', ja: '栃木県' },
  { en: 'Gunma', ja: '群馬県' },
  { en: 'Saitama', ja: '埼玉県' },
  { en: 'Chiba', ja: '千葉県' },
  { en: 'Tokyo', ja: '東京都' },
  { en: 'Kanagawa', ja: '神奈川県' },
  { en: 'Niigata', ja: '新潟県' },
  { en: 'Toyama', ja: '富山県' },
  { en: 'Ishikawa', ja: '石川県' },
  { en: 'Fukui', ja: '福井県' },
  { en: 'Yamanashi', ja: '山梨県' },
  { en: 'Nagano', ja: '長野県' },
  { en: 'Gifu', ja: '岐阜県' },
  { en: 'Shizuoka', ja: '静岡県' },
  { en: 'Aichi', ja: '愛知県' },
  { en: 'Mie', ja: '三重県' },
  { en: 'Shiga', ja: '滋賀県' },
  { en: 'Kyoto', ja: '京都府' },
  { en: 'Osaka', ja: '大阪府' },
  { en: 'Hyogo', ja: '兵庫県' },
  { en: 'Nara', ja: '奈良県' },
  { en: 'Wakayama', ja: '和歌山県' },
  { en: 'Tottori', ja: '鳥取県' },
  { en: 'Shimane', ja: '島根県' },
  { en: 'Okayama', ja: '岡山県' },
  { en: 'Hiroshima', ja: '広島県' },
  { en: 'Yamaguchi', ja: '山口県' },
  { en: 'Tokushima', ja: '徳島県' },
  { en: 'Kagawa', ja: '香川県' },
  { en: 'Ehime', ja: '愛媛県' },
  { en: 'Kochi', ja: '高知県' },
  { en: 'Fukuoka', ja: '福岡県' },
  { en: 'Saga', ja: '佐賀県' },
  { en: 'Nagasaki', ja: '長崎県' },
  { en: 'Kumamoto', ja: '熊本県' },
  { en: 'Oita', ja: '大分県' },
  { en: 'Miyazaki', ja: '宮崎県' },
  { en: 'Kagoshima', ja: '鹿児島県' },
  { en: 'Okinawa', ja: '沖縄県' },
]

// Collapses romanization variants: "AKita", "Kouchi", "Hyougo", "Kyoto Fu", "Hokkai Do".
function key(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^pref\.?/, '')
    .replace(/[\s\-_.'’]/g, '')
    .replace(/ou/g, 'o')
    .replace(/oo/g, 'o')
}

const LOOKUP = new Map<string, Prefecture>()
for (const p of PREFECTURES) {
  const k = key(p.en)
  LOOKUP.set(k, p)
  for (const suffix of ['ken', 'fu', 'to', 'do', 'prefecture']) LOOKUP.set(k + suffix, p)
  LOOKUP.set(p.ja, p)
  LOOKUP.set(p.ja.replace(/[都府県]$/, ''), p)
}

/** Resolve any spelling ("Pref.AKita", "Akita Ken", "秋田県") to the canonical prefecture. */
export function resolvePrefecture(raw: string): Prefecture | null {
  return LOOKUP.get(key(raw)) ?? LOOKUP.get(raw.trim()) ?? null
}

export function prefectureJa(en: string): string {
  return resolvePrefecture(en)?.ja ?? en
}
