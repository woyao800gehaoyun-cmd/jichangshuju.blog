export interface NavItem {
  label: string;
  href: string;
  code: string;
  description: string;
}

export const SITE_META = {
  brandZh: '机场数据',
  brandEn: 'JICHANGSHUJU ARCHIVE',
  domain: 'https://jichangshuju.blog',
  host: 'jichangshuju.blog',
  titleMain: '2026–2027年机场推荐',
  titleSecondary: '2026–2027年梯子推荐',
  slogan: '用数据看懂机场，用资料做出选择。',
  issueCode: 'VOL.2026–2027 / ARCHIVE ED.',
  established: '2026-12-16',
};

export const PRIMARY_NAV: NavItem[] = [
  { label: '机场排行', href: '/ranking/', code: '01', description: '2026–2027 品牌资费与核验档案排行' },
  { label: '品牌数据库', href: '/brands/', code: '02', description: '动态可扩展机场品牌资料档案' },
  { label: '套餐比较', href: '/packages/', code: '03', description: '月付、年付、一次性流量包横向筛选' },
  { label: '线路图谱', href: '/routes/', code: '04', description: '中转、BGP、直连、IPLC/IEPL 与 IP 研究' },
  { label: '协议百科', href: '/protocols/', code: '05', description: 'SS、SSR、V2Ray、Trojan、VLESS、sing-box' },
  { label: '客户端中心', href: '/clients/', code: '06', description: 'Windows / Mac / Android / iOS / Linux 教程' },
  { label: '使用与排障', href: '/guides/', code: '07', description: '订阅导入、连接失败与失效排查手册' },
];

export const FOOTER_COLUMNS = [
  {
    title: '核心档案',
    links: [
      { label: '2026–2027年机场推荐', href: '/guides/2026-2027-airport-recommendation-guide/' },
      { label: '2026–2027年梯子推荐', href: '/guides/2026-2027-tizi-recommendation-guide/' },
      { label: '2027机场排行榜', href: '/ranking/' },
      { label: '机场品牌数据库', href: '/brands/' },
      { label: '套餐价格对比表', href: '/packages/' },
    ],
  },
  {
    title: '技术专题',
    links: [
      { label: '中转与BGP线路图谱', href: '/routes/' },
      { label: '原生IP与家宽IP专题', href: '/guides/native-ip-airport-guide/' },
      { label: '代理协议百科', href: '/protocols/' },
      { label: '常见机场协议比较', href: '/guides/proxy-protocols-comparison/' },
      { label: '常见问题 FAQ', href: '/faq/' },
    ],
  },
  {
    title: '多端教程',
    links: [
      { label: 'Windows 机场客户端', href: '/guides/windows-airport-clients-guide/' },
      { label: 'Mac 机场客户端', href: '/guides/mac-airport-clients-guide/' },
      { label: 'Android / v2rayNG 教程', href: '/guides/android-airport-clients-guide/' },
      { label: 'iOS / Shadowrocket 教程', href: '/guides/ios-airport-clients-guide/' },
      { label: 'Linux / sing-box 教程', href: '/guides/linux-airport-clients-guide/' },
    ],
  },
  {
    title: '合规与索引',
    links: [
      { label: '资料核验方法论', href: '/guides/' },
      { label: 'XML Sitemap', href: '/sitemap.xml' },
      { label: 'RSS 订阅源', href: '/rss.xml' },
      { label: '全站检索 (Ctrl+K)', href: '/#search-trigger' },
    ],
  },
];
