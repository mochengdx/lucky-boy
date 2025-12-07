import { LotteryGrid, type User } from "@lucky-boy/lottery-grid";

const REMOTE_USERS_URL = "";
const REMOTE_CONFIG_URL = "/lottery-grid-config.json";

const AVATARS = ["/assets/avatar1.jpg", "/assets/avatar2.jpg", "/assets/avatar3.jpg", "/assets/avatar4.jpg"];

const getRandomName = () => {
  const length = Math.floor(Math.random() * (7 - 3 + 1)) + 3;
  const chars =
    "赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜戚谢邹喻柏水窦章云苏潘葛奚范彭郎鲁韦昌马苗凤花方俞任袁柳酆鲍史唐费廉岑薛雷贺倪汤滕殷罗毕郝邬安常乐于时傅皮卞齐康伍余元卜顾孟平黄和穆萧尹姚邵湛汪祁毛禹狄米贝明臧计伏成戴谈宋茅庞熊纪舒屈项祝董梁杜阮蓝闵席季麻强贾路娄危江童颜郭梅盛林刁钟徐邱骆高夏蔡田樊胡凌霍虞万支柯昝管卢莫经房裘缪干解应宗丁宣贲邓郁单杭洪包诸左石崔吉钮龚程嵇邢滑裴陆荣翁荀羊於惠甄曲家封芮羿储靳汲邴糜松井段富巫乌焦巴弓牧隗山谷车侯宓蓬全郗班仰秋仲伊宫宁仇栾暴甘钭厉戎祖武符刘景詹束龙叶幸司韶郜黎蓟薄印宿白怀蒲";
  let name = "";
  for (let i = 0; i < length; i++) {
    name += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return name;
};

const DEMO_USERS: User[] = Array.from({ length: 550 }, (_, index) => ({
  id: `demo-${index + 1}`,
  name: getRandomName(),
  avatarUrl: AVATARS[index % AVATARS.length]
}));

function App() {
  return (
    <LotteryGrid
      users={DEMO_USERS}
      configUrl={REMOTE_CONFIG_URL}
      defaultConfig={{
        text: {
          title: "2026年会 - 照片墙",
          subTitle: "",
          statusIdle: "就绪",
          statusCountdown: "启动中...",
          statusSpinning: "抽奖中...",
          statusPaused: "已暂停",
          statusStopping: "正在生成结果...",
          statusResult: "中奖名单",
          btnStart: "开始",
          btnStarting: "...",
          btnPause: "暂停",
          btnResume: "继续",
          btnStop: "停止",
          modalTag: "中奖者",
          modalTitle: "恭喜中奖",
          modalSubTitle: "2026年会",
          modalMessage: "请联系工作人员兑奖",
          btnAutoStart: "自动开始",
          btnWait: "稍后",
          btnNext: "下一轮",
          msgDemoData: "演示数据"
        },
        gridColumns: 12,
        cardWidth: 120,
        cardHeight: 160,
        gridGapX: 15,
        gridGapY: 15
      }}
    />
  );
}

export default App;
