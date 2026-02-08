export interface TVChannel {
  id: number;
  name: string;
  logo: string;
  streamUrl: string;
  category: string;
}

export const tvCategories = [
  "Todos",
  "Abertos",
  "Notícias",
  "Esportes",
  "Filmes",
  "Entretenimento",
  "Infantil",
  "Religioso",
  "Governo",
  "Educação",
  "Agro",
  "Música",
  "Regional",
  "Adulto",
] as const;

export type TVCategory = typeof tvCategories[number];

export const tvChannels: TVChannel[] = [
  // === ABERTOS ===
  {
    id: 1,
    name: "TV Cultura",
    logo: "https://i.ibb.co/nm0jXMM/cultura-3x.png",
    streamUrl: "https://player-tvcultura.stream.uol.com.br/live/tvcultura.m3u8",
    category: "Abertos",
  },
  {
    id: 2,
    name: "TV Brasil",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/TvBrasil2023.png/320px-TvBrasil2023.png",
    streamUrl: "https://tvbrasil-stream.ebc.com.br/index.m3u8",
    category: "Abertos",
  },
  {
    id: 3,
    name: "Band",
    logo: "https://i.imgur.com/w1MZpvS.png",
    streamUrl: "https://evpp.mm.uol.com.br/geob_band/bandtv/playlist.m3u8",
    category: "Abertos",
  },
  {
    id: 4,
    name: "RedeTV!",
    logo: "https://i.imgur.com/ZJgD38F.png",
    streamUrl: "https://cdn.jmvstream.com/w/AVJ-15235/playlist/playlist.m3u8",
    category: "Abertos",
  },
  {
    id: 5,
    name: "Record",
    logo: "https://i.imgur.com/sz9gTTr.png",
    streamUrl: "https://viamotionhsi.netplus.ch/live/eds/rederecordinternacional/browser-HLS8/rederecordinternacional.m3u8",
    category: "Abertos",
  },
  {
    id: 6,
    name: "SBT Interior",
    logo: "https://i.imgur.com/IkZfa4j.png",
    streamUrl: "https://cdn.jmvstream.com/w/LVW-10801/LVW10801_Xvg4R0u57n/playlist.m3u8",
    category: "Abertos",
  },
  {
    id: 7,
    name: "Rede CNT",
    logo: "https://i.imgur.com/jcasAmw.png",
    streamUrl: "http://168.205.87.198:8555/live/1368/123456/150.m3u8",
    category: "Abertos",
  },

  // === NOTÍCIAS ===
  {
    id: 10,
    name: "Record News",
    logo: "https://i.imgur.com/HZDRG0K.png",
    streamUrl: "https://record-live-hls.akamaized.net/recordnews/recordnews.m3u8",
    category: "Notícias",
  },
  {
    id: 11,
    name: "CNN Brasil",
    logo: "https://i.imgur.com/4fJBLKL.png",
    streamUrl: "https://cdn-3.nowe.com/live/cnn/playlist.m3u8",
    category: "Notícias",
  },
  {
    id: 12,
    name: "Jovem Pan News",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Jovem_Pan_logo_2018.svg/512px-Jovem_Pan_logo_2018.svg.png",
    streamUrl: "https://d6yfbj4xxtrod.cloudfront.net/out/v1/7836eb391ec24452b149f3dc6df15bbd/index.m3u8",
    category: "Notícias",
  },
  {
    id: 13,
    name: "Canal 38",
    logo: "https://i.imgur.com/co7TCWC.png",
    streamUrl: "https://cdn.jmvstream.com/w/LVW-8503/LVW8503_d0V5oduFlK/playlist.m3u8",
    category: "Notícias",
  },
  {
    id: 14,
    name: "Times Brasil CNBC",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Times_Brasil_CNBC_logo_2025.svg/512px-Times_Brasil_CNBC_logo_2025.svg.png",
    streamUrl: "https://cr7v.short.gy/ManoTV/TimesBrasil/Whats75991634025/CNBC/Index.m3u8",
    category: "Notícias",
  },
  {
    id: 15,
    name: "Plena TV",
    logo: "https://i.imgur.com/lH4RT7b.png",
    streamUrl: "https://cdn.jmvstream.com/w/LVW-9591/LVW9591_PmXtgATnaS/playlist.m3u8",
    category: "Notícias",
  },
  {
    id: 16,
    name: "TCM 10 HD",
    logo: "https://i.imgur.com/aMuMVvB.png",
    streamUrl: "https://live.tcm10.com.br/tcm10hd/stream.m3u8",
    category: "Notícias",
  },

  // === ESPORTES ===
  {
    id: 20,
    name: "Canal do Inter",
    logo: "https://i.imgur.com/TQFWEIS.png",
    streamUrl: "https://video01.soultv.com.br/internacional/internacional/playlist.m3u8",
    category: "Esportes",
  },
  {
    id: 21,
    name: "Combate Global",
    logo: "https://i.imgur.com/ZPYK5jr.png",
    streamUrl: "https://stream.ads.ottera.tv/playlist.m3u8?network_id=960",
    category: "Esportes",
  },
  {
    id: 22,
    name: "FIFA+",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/FIFA%2B_(2025).svg/700px-FIFA%2B_(2025).svg.png",
    streamUrl: "https://e3be9ac5.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/TEctYnJfRklGQVBsdXNQb3J0dWd1ZXNlX0hMUw/playlist.m3u8",
    category: "Esportes",
  },
  {
    id: 23,
    name: "TVMatic Fight",
    logo: "https://i.imgur.com/l5PBcKN.png",
    streamUrl: "http://cdn.tvmatic.net/fight.m3u8",
    category: "Esportes",
  },

  // === FILMES ===
  {
    id: 30,
    name: "Pluto TV Cine Drama",
    logo: "https://i.imgur.com/AQBtheU.png",
    streamUrl: "https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5f1210d14ae1f80007bafb1d/master.m3u8?advertisingId=channel&appName=rokuchannel&appVersion=1.0&deviceDNT=1&deviceId=channel&deviceMake=rokuChannel&deviceModel=web&deviceType=rokuChannel&deviceVersion=1.0&embedPartner=rokuChannel",
    category: "Filmes",
  },
  {
    id: 31,
    name: "Pluto TV Cine Família",
    logo: "https://i.imgur.com/r9UhBfV.png",
    streamUrl: "https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5f171f032cd22e0007f17f3d/master.m3u8?advertisingId=channel&appName=rokuchannel&appVersion=1.0&deviceDNT=1&deviceId=channel&deviceMake=rokuChannel&deviceModel=web&deviceType=rokuChannel&deviceVersion=1.0&embedPartner=rokuChannel",
    category: "Filmes",
  },
  {
    id: 32,
    name: "Superflix TV",
    logo: "https://i.imgur.com/lvUbMen.png",
    streamUrl: "https://streaming.cloudecast.com/hls/superflix/index.m3u8",
    category: "Filmes",
  },
  {
    id: 33,
    name: "Ghost TV",
    logo: "https://i.imgur.com/ZVO8GVI.png",
    streamUrl: "https://stmv.video.expressolider.com.br/ghostv/ghostv/playlist.m3u8",
    category: "Filmes",
  },
  {
    id: 34,
    name: "MyTime Movie",
    logo: "https://i.imgur.com/aiGQtzI.png",
    streamUrl: "https://appletree-mytime-samsungbrazil.amagi.tv/playlist.m3u8",
    category: "Filmes",
  },
  {
    id: 35,
    name: "Classique TV",
    logo: "https://i.imgur.com/rHxcraT.png",
    streamUrl: "https://stmv1.srvif.com/classique/classique/playlist.m3u8",
    category: "Filmes",
  },
  {
    id: 36,
    name: "AWTV",
    logo: "https://i.imgur.com/2tdMyef.png",
    streamUrl: "https://awtv.nuvemplay.live/hls/stream.m3u8",
    category: "Filmes",
  },

  // === ENTRETENIMENTO ===
  {
    id: 40,
    name: "MTV Brasil",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/MTV_2021_%28brand_version%29.svg/512px-MTV_2021_%28brand_version%29.svg.png",
    streamUrl: "https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5f1212fb81e85c00077ae9ef/master.m3u8?advertisingId=channel&appName=rokuchannel&appVersion=1.0&deviceDNT=1&deviceId=channel&deviceMake=rokuChannel&deviceModel=web&deviceType=rokuChannel&deviceVersion=1.0&embedPartner=rokuChannel",
    category: "Entretenimento",
  },
  {
    id: 41,
    name: "Pluto TV Retrô",
    logo: "https://i.imgur.com/wztO3GM.png",
    streamUrl: "https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5f1212ad1728050007a523b8/master.m3u8?advertisingId=channel&appName=rokuchannel&appVersion=1.0&deviceDNT=1&deviceId=channel&deviceMake=rokuChannel&deviceModel=web&deviceType=rokuChannel&deviceVersion=1.0&embedPartner=rokuChannel",
    category: "Entretenimento",
  },
  {
    id: 42,
    name: "Loading",
    logo: "https://i.imgur.com/R0aflu1.png",
    streamUrl: "https://stmv1.srvif.com/loadingtv/loadingtv/playlist.m3u8",
    category: "Entretenimento",
  },
  {
    id: 43,
    name: "BDC TV",
    logo: "https://i.imgur.com/6ckHV6k.jpeg",
    streamUrl: "https://video01.kshost.com.br/bdctv/bdctv/playlist.m3u8",
    category: "Entretenimento",
  },
  {
    id: 44,
    name: "Rede NGT",
    logo: "https://i.imgur.com/ZFN1R4B.png",
    streamUrl: "https://isaocorp.cloudecast.com/ngt/index.m3u8",
    category: "Entretenimento",
  },
  {
    id: 45,
    name: "TVMatic Comedy",
    logo: "https://i.imgur.com/l5PBcKN.png",
    streamUrl: "http://cdn.tvmatic.net/comedy.m3u8",
    category: "Entretenimento",
  },
  {
    id: 46,
    name: "Pluto TV Vida Real",
    logo: "https://i.imgur.com/dRbBbxP.png",
    streamUrl: "https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5f32d4d9ec194100070c7449/master.m3u8?advertisingId=channel&appName=rokuchannel&appVersion=1.0&deviceDNT=1&deviceId=channel&deviceMake=rokuChannel&deviceModel=web&deviceType=rokuChannel&deviceVersion=1.0&embedPartner=rokuChannel",
    category: "Entretenimento",
  },
  {
    id: 47,
    name: "Pluto TV Investigação",
    logo: "https://i.imgur.com/JlQq0YJ.png",
    streamUrl: "https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5f32cf37c9ff2b00082adbc8/master.m3u8?advertisingId=channel&appName=rokuchannel&appVersion=1.0&deviceDNT=1&deviceId=channel&deviceMake=rokuChannel&deviceModel=web&deviceType=rokuChannel&deviceVersion=1.0&embedPartner=rokuChannel",
    category: "Entretenimento",
  },

  // === INFANTIL ===
  {
    id: 50,
    name: "Gloob",
    logo: "https://i.imgur.com/N1BUULh.png",
    streamUrl: "http://45.235.0.78/Gloob/playlist.m3u8",
    category: "Infantil",
  },
  {
    id: 51,
    name: "Turma da Mônica",
    logo: "https://i.imgur.com/nrvPPrW.png",
    streamUrl: "https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5f997e44949bc70007a6941e/master.m3u8?advertisingId=channel&appName=rokuchannel&appVersion=1.0&deviceDNT=1&deviceId=channel&deviceMake=rokuChannel&deviceModel=web&deviceType=rokuChannel&deviceVersion=1.0&embedPartner=rokuChannel",
    category: "Infantil",
  },
  {
    id: 52,
    name: "Geekdot",
    logo: "https://i.imgur.com/jML1u4O.png",
    streamUrl: "https://stream.ichibantv.com:3764/hybrid/play.m3u8",
    category: "Infantil",
  },
  {
    id: 53,
    name: "Gospel Cartoon",
    logo: "https://i.imgur.com/yxjPno5.png",
    streamUrl: "https://stmv1.srvif.com/gospelcartoon/gospelcartoon/playlist.m3u8",
    category: "Infantil",
  },
  {
    id: 54,
    name: "Kuriakos Kids",
    logo: "https://i.imgur.com/SRX6EPY.png",
    streamUrl: "https://w2.manasat.com/kkids/smil:kkids.smil/playlist.m3u8",
    category: "Infantil",
  },

  // === RELIGIOSO ===
  {
    id: 60,
    name: "TV Aparecida",
    logo: "https://i.imgur.com/kxrja0X.png",
    streamUrl: "https://cdn.jmvstream.com/w/LVW-9716/LVW9716_HbtQtezcaw/playlist.m3u8",
    category: "Religioso",
  },
  {
    id: 61,
    name: "TV Canção Nova",
    logo: "https://i.imgur.com/OaM9hkH.png",
    streamUrl: "https://5c65286fc6ace.streamlock.net/cancaonova/CancaoNova.stream_720p/playlist.m3u8",
    category: "Religioso",
  },
  {
    id: 62,
    name: "Novo Tempo",
    logo: "https://i.postimg.cc/mgpGyqRg/novotempo.png",
    streamUrl: "https://stream.live.novotempo.com/tv/smil:tvnovotempo.smil/playlist.m3u8",
    category: "Religioso",
  },
  {
    id: 63,
    name: "Rede Gospel",
    logo: "https://i.imgur.com/mttSwgO.png",
    streamUrl: "https://redegospel-aovivo.nuvemplay.live/hls/stream.m3u8",
    category: "Religioso",
  },
  {
    id: 64,
    name: "RIT TV",
    logo: "https://i.imgur.com/Unjs1wi.png",
    streamUrl: "https://acesso.ecast.site:3648/live/ritlive.m3u8",
    category: "Religioso",
  },
  {
    id: 65,
    name: "TV Evangelizar",
    logo: "https://i.imgur.com/IrYR7Kp.png",
    streamUrl: "https://5f593df7851db.streamlock.net/evangelizar/tv/playlist.m3u8",
    category: "Religioso",
  },

  // === GOVERNO ===
  {
    id: 70,
    name: "TV Senado",
    logo: "https://i.imgur.com/NhWJzWj.png",
    streamUrl: "https://cdn.jmvstream.com/w/LVW-10620/ngrp:LVW10620_g5hYxPuPcw_live_all/playlist.m3u8",
    category: "Governo",
  },
  {
    id: 71,
    name: "TV Câmara",
    logo: "https://i.imgur.com/Sdou1Ab.png",
    streamUrl: "https://stream3.camara.gov.br/tv1/manifest.m3u8",
    category: "Governo",
  },
  {
    id: 72,
    name: "TV Justiça",
    logo: "https://i.imgur.com/8XkK5pF.png",
    streamUrl: "https://cdn.jmvstream.com/w/LVW-10621/ngrp:LVW10621_wJVEYy3WRw_live_all/playlist.m3u8",
    category: "Governo",
  },
  {
    id: 73,
    name: "Canal Gov",
    logo: "https://i.imgur.com/rHPY0Yv.png",
    streamUrl: "https://canalgov-stream.ebc.com.br/index.m3u8",
    category: "Governo",
  },
  {
    id: 74,
    name: "Canal Educação",
    logo: "https://i.imgur.com/OOB7nrS.png",
    streamUrl: "https://canaleducacao-stream.ebc.com.br/index.m3u8",
    category: "Governo",
  },

  // === EDUCAÇÃO ===
  {
    id: 80,
    name: "Rede Minas",
    logo: "https://i.imgur.com/MtQWAHv.png",
    streamUrl: "https://v4-slbps-sambavideos.akamaized.net/live/3282,8114,ec4b5a296d97fa99bf990662f5b4f8e1;base64np;Mc8VDxqNjXKCAf8!/amlst:Mc_tFgfGiHOdQXPB/chunklist_.m3u8",
    category: "Educação",
  },
  {
    id: 81,
    name: "SESC TV",
    logo: "https://i.imgur.com/Mu8O6CV.png",
    streamUrl: "https://slbps-ml-sambatech.akamaized.net/samba-live/2472/7424/8a00fe7cc36ac263b2c3e9324497d5ff/video/93a9920d-1b24-4c5e-a7d2-63d5489f59b5_index.m3u8",
    category: "Educação",
  },
  {
    id: 82,
    name: "Canal Saúde",
    logo: "https://i.imgur.com/ht4tUOc.png",
    streamUrl: "https://arkyvbre1g.zoeweb.tv/fiocruz/fiocruz.stream/playlist.m3u8",
    category: "Educação",
  },
  {
    id: 83,
    name: "TV Mackenzie",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/TV_Mackenzie_logo.svg/512px-TV_Mackenzie_logo.svg.png",
    streamUrl: "https://player.internetaovivo.com:8443/live_tvmackenzieabr/tvmackenzieabr/playlist.m3u8",
    category: "Educação",
  },
  {
    id: 84,
    name: "Pluto TV Natureza",
    logo: "https://i.imgur.com/RuyQQ6M.png",
    streamUrl: "https://service-stitcher.clusters.pluto.tv/v1/stitch/embed/hls/channel/5f1213ba0ecebc00070e170f/master.m3u8?advertisingId=channel&appName=rokuchannel&appVersion=1.0&deviceDNT=1&deviceId=channel&deviceMake=rokuChannel&deviceModel=web&deviceType=rokuChannel&deviceVersion=1.0&embedPartner=rokuChannel",
    category: "Educação",
  },

  // === AGRO ===
  {
    id: 90,
    name: "Canal Rural",
    logo: "https://i.imgur.com/w9R9IIX.png",
    streamUrl: "https://607d2a1a47b1f.streamlock.net/crur/smil:canalrural.smil/playlist.m3u8",
    category: "Agro",
  },
  {
    id: 91,
    name: "AgroBrasil TV",
    logo: "https://i.imgur.com/aNkP7Zd.png",
    streamUrl: "http://45.162.230.234:1935/agrobrasiltv/agrobrasiltv/playlist.m3u8",
    category: "Agro",
  },
  {
    id: 92,
    name: "Canal do Criador",
    logo: "https://i.imgur.com/k29So6X.png",
    streamUrl: "https://607d2a1a47b1f.streamlock.net/crur/smil:canaldocriador.smil/playlist.m3u8",
    category: "Agro",
  },

  // === MÚSICA ===
  {
    id: 100,
    name: "KpopTV Play",
    logo: "https://i.imgur.com/Tf0vweF.png",
    streamUrl: "https://giatv.bozztv.com/giatv/giatv-kpoptvplay/kpoptvplay/playlist.m3u8",
    category: "Música",
  },
  {
    id: 101,
    name: "Master Show TV",
    logo: "https://i.imgur.com/haXHFCT.png",
    streamUrl: "https://mastershowtv.videovox.pw/master6123/master6123/playlist.m3u8",
    category: "Música",
  },

  // === REGIONAL ===
  {
    id: 110,
    name: "Amazon Sat",
    logo: "https://i.imgur.com/7rjCS5i.png",
    streamUrl: "https://amazonsat.brasilstream.com.br/hls/amazonsat/index.m3u8",
    category: "Regional",
  },
  {
    id: 111,
    name: "TV Brasil Central",
    logo: "https://i.imgur.com/VgjVlp3.png",
    streamUrl: "https://tbc.zoeweb.tv/tbc/tbc/playlist.m3u8",
    category: "Regional",
  },
  {
    id: 112,
    name: "TV Ceará",
    logo: "https://i.imgur.com/rvQucQg.png",
    streamUrl: "https://cdn.jmvstream.com/w/AVJ-12940/playlist/playlist.m3u8",
    category: "Regional",
  },
  {
    id: 113,
    name: "TV Arapuan",
    logo: "https://i.imgur.com/3395A2h.png",
    streamUrl: "https://5b7f3c45ab7c2.streamlock.net/arapuan/ngrp:arapuan_all/playlist.m3u8",
    category: "Regional",
  },
  {
    id: 114,
    name: "TV Cidade Verde",
    logo: "https://i.imgur.com/SysgBqZ.png",
    streamUrl: "https://stmv1.transmissaodigital.com/cidadeverdenovo/cidadeverdenovo/playlist.m3u8",
    category: "Regional",
  },
  {
    id: 115,
    name: "Minha Lista",
    logo: "https://i.imgur.com/4fJBLKL.png",
    streamUrl: "http://tv.minhalista.me:80/hermanobessa/hfz2c6hfz/52283",
    category: "Regional",
  },

  // === ADULTO ===
  {
    id: 120,
    name: "Playboy TV",
    logo: "https://i.imgur.com/8kQfXwS.png",
    streamUrl: "https://stream.ads.ottera.tv/playlist.m3u8?network_id=2706",
    category: "Adulto",
  },
  {
    id: 121,
    name: "Venus TV",
    logo: "https://i.imgur.com/YKz6hFo.png",
    streamUrl: "https://stmv1.srvif.com/venustv/venustv/playlist.m3u8",
    category: "Adulto",
  },
  {
    id: 122,
    name: "Sexy Hot",
    logo: "https://i.imgur.com/JlQq0YJ.png",
    streamUrl: "https://stream.ads.ottera.tv/playlist.m3u8?network_id=4498",
    category: "Adulto",
  },
];
