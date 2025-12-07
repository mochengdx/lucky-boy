import { PlanetStar, type User } from "@lucky-boy/lottery-mars";
import { PLANET_STAR_DEFAULT_CONFIG } from "../../config/planetStarDefaultConfig";

const REMOTE_USERS_URL = "";
const REMOTE_CONFIG_URL = "/planet-star-config.json";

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
  avatarUrl: AVATARS[Math.floor(Math.random() * AVATARS.length)]
}));

export default function App() {
  return (
    <>
      <PlanetStar
        defaultConfig={PLANET_STAR_DEFAULT_CONFIG}
        remoteUsersUrl={REMOTE_USERS_URL}
        demoUsers={DEMO_USERS}
        configUrl={REMOTE_CONFIG_URL}
      />
    </>
  );
}
