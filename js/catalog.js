window.PHYSICS_BOOKS = [
  {
    "n": "必修第一册",
    "code": "01",
    "topic": "运动与力",
    "pdf": "textbooks/必修第一册.pdf",
    "chapters": [
      "序言 物理学：物质及其运动规律的科学",
      "第一章 运动的描述",
      "第二章 匀变速直线运动的研究",
      "第三章 相互作用——力",
      "第四章 运动和力的关系"
    ],
    "pages": [
      12,
      20,
      43,
      64,
      88
    ],
    "offset": 6,
    "total": 128
  },
  {
    "n": "必修第二册",
    "code": "02",
    "topic": "曲线运动与机械能",
    "pdf": "textbooks/必修第二册.pdf",
    "chapters": [
      "第五章 抛体运动",
      "第六章 圆周运动",
      "第七章 万有引力与宇宙航行",
      "第八章 机械能守恒定律"
    ],
    "pages": [
      5,
      26,
      47,
      77
    ],
    "offset": 4,
    "total": 111
  },
  {
    "n": "必修第三册",
    "code": "03",
    "topic": "电场与电路",
    "pdf": "textbooks/必修第三册.pdf",
    "chapters": [
      "第九章 静电场及其应用",
      "第十章 静电场中的能量",
      "第十一章 电路及其应用",
      "第十二章 电能 能量守恒定律",
      "第十三章 电磁感应与电磁波初步"
    ],
    "pages": [
      5,
      29,
      56,
      82,
      107
    ],
    "offset": 4,
    "total": 140
  },
  {
    "n": "选择性必修第一册",
    "code": "04",
    "topic": "动量、振动、波与光",
    "pdf": "textbooks/选择性必修第一册.pdf",
    "chapters": [
      "第一章 动量守恒定律",
      "第二章 机械振动",
      "第三章 机械波",
      "第四章 光"
    ],
    "pages": [
      5,
      34,
      61,
      83
    ],
    "offset": 4,
    "total": 118
  },
  {
    "n": "选择性必修第二册",
    "code": "05",
    "topic": "磁场与电磁感应",
    "pdf": "textbooks/选择性必修第二册.pdf",
    "chapters": [
      "第一章 安培力与洛伦兹力",
      "第二章 电磁感应",
      "第三章 交变电流",
      "第四章 电磁振荡与电磁波",
      "第五章 传感器"
    ],
    "pages": [
      5,
      26,
      50,
      72,
      92
    ],
    "offset": 4,
    "total": 118
  },
  {
    "n": "选择性必修第三册",
    "code": "06",
    "topic": "热学与近代物理",
    "pdf": "textbooks/选择性必修第三册.pdf",
    "chapters": [
      "第一章 分子动理论",
      "第二章 气体、固体和液体",
      "第三章 热力学定律",
      "第四章 原子结构和波粒二象性",
      "第五章 原子核"
    ],
    "pages": [
      5,
      22,
      49,
      70,
      104
    ],
    "offset": 4,
    "total": 140
  }
];
window.PHYSICS_EXPERIMENTS = [
  {
    "title": "简谐运动",
    "slug": "simple-harmonic-motion",
    "section": "第 1—3 节",
    "formula": "x = A cos(ωt + φ)",
    "desc": "拖动弹簧振子，比较位移、速度和加速度，观察回复力与能量转换。",
    "book": "选择性必修第一册",
    "chapter": "第二章 机械振动",
    "href": "experiments/simple-harmonic-motion/index.html",
    "status": "已实现",
    "version": "0.3.3"
  },
  {
    "title": "单摆与重力加速度",
    "slug": "pendulum",
    "section": "第 4—5 节",
    "formula": "T₀ ≈ 2π√(L/g)",
    "desc": "用单摆测量重力加速度。比较大小摆角，记录多次全振动的时间。",
    "book": "选择性必修第一册",
    "chapter": "第二章 机械振动",
    "href": "experiments/pendulum/index.html",
    "status": "已实现",
    "version": "0.3.0"
  },
  {
    "title": "受迫振动与共振",
    "slug": "resonance",
    "section": "第 6 节",
    "formula": "f ≈ f₀",
    "desc": "扫过固有频率，观察驱动力和阻尼怎样影响振幅与相位。",
    "book": "选择性必修第一册",
    "chapter": "第二章 机械振动",
    "href": "experiments/resonance/index.html",
    "status": "已实现",
    "version": "0.3.1"
  }
];
