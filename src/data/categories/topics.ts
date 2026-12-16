export interface TopicCluster {
  id: string;
  code: string;
  name: string;
  shortDesc: string;
  href: string;
  categories: string[];
}

export const TOPIC_CLUSTERS: TopicCluster[] = [
  {
    id: 'pillar',
    code: 'SEC-01',
    name: '年度总览与选购支柱',
    shortDesc: '2026–2027 机场推荐、梯子推荐、排行榜、品牌大全与计费体系深度指南。',
    href: '/guides/',
    categories: ['pillar'],
  },
  {
    id: 'routes',
    code: 'SEC-02',
    name: '线路架构与跨境传输',
    shortDesc: '中转、BGP、直连、IPLC 与 IEPL 传输路径原理、适用边界与选型差异。',
    href: '/routes/',
    categories: ['routes'],
  },
  {
    id: 'ip',
    code: 'SEC-03',
    name: '出口 IP 属性档案',
    shortDesc: '原生 IP、家宽 IP、住宅 IP 与数据中心机房 IP 的归属、ASN 与风控差异。',
    href: '/routes/#ip-research',
    categories: ['ip'],
  },
  {
    id: 'protocols',
    code: 'SEC-04',
    name: '代理协议技术百科',
    shortDesc: 'Shadowsocks、SSR、V2Ray (VMess/VLESS)、Trojan 与 sing-box 内核演进对比。',
    href: '/protocols/',
    categories: ['protocols'],
  },
  {
    id: 'clients',
    code: 'SEC-05',
    name: '五端客户端配置手册',
    shortDesc: '覆盖 Windows、macOS、Android、iOS 与 Linux 主流代理客户端安装与订阅管理。',
    href: '/clients/',
    categories: ['windows', 'mac', 'android', 'ios', 'linux'],
  },
  {
    id: 'troubleshooting',
    code: 'SEC-06',
    name: '订阅导入与故障排查',
    shortDesc: '订阅链接解析、Clash/小火箭导入步骤、连接超时与订阅失效的系统化排障。',
    href: '/guides/#troubleshooting',
    categories: ['guides'],
  },
  {
    id: 'reviews',
    code: 'SEC-07',
    name: '独立品牌核验评测',
    shortDesc: '基于已建档公开资费与核验记录的品牌深度拆解，严格区分推广排序与客观核验。',
    href: '/brands/',
    categories: ['reviews'],
  },
];
