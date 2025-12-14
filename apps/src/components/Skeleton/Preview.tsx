import classnames from "classnames";
import { useRef, useState } from "react";
import CardDetailSkeleton from "./CardDetailSkeleton";
import DashboardSkeleton from "./DashboardSkeleton";
import FormSkeleton from "./FormSkeleton";
import LeaderboardSkeleton from "./LeaderboardSkeleton";
import ShopSkeleton from "./ShopSkeleton";
import styles from "./skeleton.module.less";

const components = [
  { id: "detail", title: "藏品详情 (Details)", Component: CardDetailSkeleton },
  { id: "form", title: "表单输入 (Form)", Component: FormSkeleton },
  { id: "dashboard", title: "日历首页 (Home)", Component: DashboardSkeleton },
  { id: "leaderboard", title: "排行榜 (Rank)", Component: LeaderboardSkeleton },
  { id: "shop", title: "鲸贝商城 (Shop)", Component: ShopSkeleton }
];

export default function Preview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (scrollRef.current) {
      const index = Math.round(scrollRef.current.scrollLeft / scrollRef.current.clientWidth);
      setActiveIndex(index);
    }
  };

  const scrollTo = (index: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        left: index * scrollRef.current.clientWidth,
        behavior: "smooth"
      });
    }
  };

  return (
    <>
      <div className={classnames(styles["app-container"], styles["preview-container"])}>
        {/* Phone Frame with Swiper */}
        <div className={classnames(styles["phone-frame"], styles["preview-frame"])}>
          <div ref={scrollRef} onScroll={handleScroll} className={classnames(styles["preview-scroll"])}>
            {components.map(({ id, Component }) => (
              <div key={id} className={styles["preview-item"]}>
                <Component />
              </div>
            ))}
          </div>

          {/* Overlay Title */}
          <div className={classnames(styles["label-title"], styles["preview-label"])}>
            {components[activeIndex]?.title}
          </div>
        </div>

        {/* Dots Indicator */}
        <div className={styles["preview-dots"]}>
          {components.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={classnames(styles["preview-dot"], {
                [styles["preview-dot-active"]]: activeIndex === index,
                [styles["preview-dot-inactive"]]: activeIndex !== index
              })}
            />
          ))}
        </div>
      </div>
    </>
  );
}
